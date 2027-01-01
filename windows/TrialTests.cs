using System;
using System.Linq;
using System.IO;
using System.Diagnostics;
using System.Drawing;
using System.Threading;
using System.Windows.Forms;
using System.Text;

namespace Recall {
internal static class TrialTests {
    // Never accept a real library or passphrase. Every run creates its own new folder.
    const string Pass="Synthetic · नमस्ते · 123";
    const string Note="Café 東京 🌱";
    static readonly byte[] Bytes=Enumerable.Range(0,256).Select(i=>(byte)i).ToArray();
    static string dir;
    static string PathOf(string s){return Path.Combine(dir,s);}
    static void Assert(bool yes,string name){
        if(!yes)throw new Exception(name);
        Console.WriteLine("PASS "+name);
    }
    static void Reject(Action attempt,string name){
        try{attempt();}catch(Exception e){
            if(!(e is IOException || e is InvalidDataException || e is System.Security.Cryptography.CryptographicException
                || e is System.Runtime.Serialization.SerializationException || e is FormatException))throw;
            Console.WriteLine("REFUSED "+name);return;
        }
        throw new Exception("Accepted "+name);
    }
    static Item New(Vault v,string s){
        return Item.Make(v.Data,null,Encoding.UTF8.GetBytes(s),"Note","text/plain","Note","Windows");
    }
    static T Find<T>(Form f,string name) where T:Control {
        return f.Controls.OfType<T>().Single(c=>c.AccessibleName==name);
    }
    static void Seed(){
        using(var vault=new Vault(PathOf("native"))){
            vault.Open(Pass);
            var note=New(vault,Note);
            var timer=Stopwatch.StartNew();
            Assert(vault.Save(note),"new");
            Console.WriteLine("First commit ms "+timer.ElapsedMilliseconds);
            var binary=Item.Make(vault.Data,note.id,Bytes,"sample.bin","application/octet-stream","File","Windows");
            vault.Save(binary);
            vault.Backup(PathOf("native.recall"));
            // No normal shutdown or acknowledgement. Parent kills only this child.
            Console.WriteLine("COMMITTED");
            Console.Out.Flush();
            Thread.Sleep(60000);
        }
    }
    static void Check(){
        var self=typeof(TrialTests).Assembly.Location;
        var info=new ProcessStartInfo(self,"seed \""+dir+"\""){UseShellExecute=false,RedirectStandardOutput=true,CreateNoWindow=true};
        using(var child=Process.Start(info)){
            string line;
            while((line=child.StandardOutput.ReadLine())!=null && line!="COMMITTED")Console.WriteLine(line);
            if(line!="COMMITTED")throw new Exception("No commit");
            child.Kill();child.WaitForExit();
        }
        string file=PathOf("native/library.recall");
        var original=File.ReadAllBytes(file);
        using(var v=new Vault(PathOf("native")))
        using(var stale=new Vault(PathOf("native"))){
            Reject(()=>v.Open("incorrect"),"wrong password");
            v.Open(Pass);
            stale.Open(Pass);
            var items=v.Data.events;
            Assert(items.Count==2 && items[0].Matches("Cafe\u0301 東京") && items[1].Original.SequenceEqual(Bytes)
                && items[1].target==items[0].id,"restart, Unicode, append and original bytes");
            var retry=stale.Data.events[1];
            Assert(!v.Save(retry)&&File.ReadAllBytes(file).SequenceEqual(original),"lost ACK, exact retry no rewrite");
            retry.target=null;Reject(()=>v.Save(retry),"changed target");
            retry.target=items[0].id;retry.account="other";Reject(()=>v.Save(retry),"changed account");
            retry.account=items[0].account;retry.name="other";Reject(()=>v.Save(retry),"conflicting payload");
            var next=New(v,Note);
            using(new FileStream(file+".lock",FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None))
                Reject(()=>v.Save(next),"unavailable writer");
            Assert(File.ReadAllBytes(file).SequenceEqual(original)&&v.Data.events.Count==2,"refusal unchanged");
            Assert(v.Save(next)&&!v.Save(next)&&v.Data.events.Count==3,"same intent retried once, intentional repeat distinct");
            Reject(()=>stale.Save(New(stale,"stale")),"stale writer");
            var bad=New(v,"invalid");bad.target=items[1].id;
            Reject(()=>v.Save(bad),"nonroot destination");
            bad.target=items[0].id;bad.day="2000-02-29";
            Reject(()=>v.Save(bad),"wrong day");
            v.Export(items[1],PathOf("original.bin"));
            Assert(File.ReadAllBytes(PathOf("original.bin")).SequenceEqual(Bytes),"binary export "+Item.Hash(Bytes));
            Reject(()=>v.Export(items[0],PathOf("original.bin")),"overwrite");
            Reject(()=>Item.Make(v.Data,null,new byte[Vault.MaxItem+1],"x","x","File","Windows"),"oversize item");
            var encoded=Encoding.UTF8.GetString(original);
            int pos=encoded.IndexOf("\"cipher\":\"",StringComparison.Ordinal)+10;
            Assert(pos>=10&&!encoded.Contains("sample.bin"),"encrypted envelope");
            original[pos]=(byte)(original[pos]=='A'?'B':'A');
            File.WriteAllBytes(PathOf("bad.recall"),original);
            using(var other=new Vault(PathOf("restore"))){
                Reject(()=>other.Open(Pass,PathOf("bad.recall")),"modified ciphertext");
                Assert(!other.Exists,"no partial restore");
                other.Open(Pass,PathOf("native.recall"));
                Assert(other.Data.account==v.Data.account&&other.Data.device!=v.Data.device&&other.Data.events.Count==2
                    &&other.Data.events[0].id==items[0].id,"restore to fresh device");
                other.Dispose();
                Reject(()=>other.Open(Pass,PathOf("native.recall")),"restore over existing");
                other.Open(Pass);
                Assert(other.Data.events.Count==2,"offline restored reopen");
            }
        }
    }
    static void ExerciseForms(float scale,int width){
        string root=PathOf("ui"+width);
        using(var v=new Vault(root)){
            v.Open(Pass,PathOf("native.recall"));
            int saves=0;
            using(var quick=new Quick(v,()=>saves++,scale,width)){
                quick.Show();Application.DoEvents();
                var note=Find<TextBox>(quick,"Note");
                Assert(note.Focused,"note initial focus");
                note.Text=Note+" · here";
                var choices=Find<ListBox>(quick,"Destination");
                Assert(choices.Items.Count==2,"visible destination");
                choices.SelectedIndex=1;
                var save=Find<Button>(quick,"Add to memory");
                Assert(save.Right<quick.ClientSize.Width && save.Bottom<quick.ClientSize.Height,"bounded buttons "+width);
                using(new FileStream(Path.Combine(root,"library.recall.lock"),FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None))
                    save.PerformClick();
                Assert(saves==0 && v.Data.events.Count==2 && note.ReadOnly && !choices.Enabled,"failed write pins intent");
                Find<Button>(quick,"Retry").PerformClick();
                Assert(saves==1 && v.Data.events.Count==3 && v.Data.events[2].target==v.Data.events[0].id,"retry visible append");
            }
            using(var quick=new Quick(v,()=>saves++,scale,width)){
                quick.Show();Application.DoEvents();
                Find<TextBox>(quick,"Note").Text="Cancel";
                Find<Button>(quick,"Cancel").PerformClick();
                Assert(quick.IsDisposed && v.Data.events.Count==3,"cancel without save");
            }
            using(var home=new Timeline(v,()=>{},()=>{},1)){
                home.Show();Application.DoEvents();
                var search=Find<TextBox>(home,"Search");
                var list=Find<ListBox>(home,"Timeline");
                search.Text="café";
                Assert(list.Items.Count==2 && Find<TextBox>(home,"Capture detail").Text==Note+" · here","search detail");
                Find<ComboBox>(home,"Device").SelectedItem=v.Data.device;
                Assert(list.Items.Count==1,"device restriction");
                Assert(home.Controls.OfType<Label>().Any(l=>l.Text.Contains("Memory from another device"))
                    && !home.Controls.OfType<Label>().Any(l=>l.Text.Contains(Note)),"filtered root title withheld");
                var date=Find<DateTimePicker>(home,"Filter by day");
                date.Checked=true;date.Value=DateTime.Today.AddDays(-1);
                Assert(list.Items.Count==0,"day restriction");
                home.Close();
            }
        }
    }
    // Controlled clock only for synthetic capture UI; never change the system clock.
    static void MidnightAndSearch(){
        var now=new DateTimeOffset(2027,1,1,23,59,59,TimeSpan.Zero);
        using(var v=new Vault(PathOf("midnight"))){
            v.Open(Pass);
            var root=Item.Make(v.Data,null,Encoding.UTF8.GetBytes("old root"),"Note","text/plain","Note","Synthetic",now);
            v.Save(root);
            var future=Item.Make(v.Data,null,Encoding.UTF8.GetBytes("current root"),"Note","text/plain","Note","Synthetic",now.AddSeconds(2));
            v.Save(future);
            int saves=0;
            using(var q=new Quick(v,()=>saves++,1,320,()=>now)){
                q.Show();Application.DoEvents();
                var choices=Find<ListBox>(q,"Destination");
                var note=Find<TextBox>(q,"Note");
                Assert(choices.Items.Count==2 && choices.SelectedIndex==0,"new/default and old root directly visible");
                choices.SelectedIndex=1;
                note.Text="draft across midnight";
                now=now.AddSeconds(2);
                Find<Button>(q,"Add to memory").PerformClick();
                Assert(saves==0 && v.Data.events.Count==2 && note.Text=="draft across midnight" && !note.ReadOnly
                    && choices.Enabled && choices.SelectedIndex==-1 && choices.Items.Count==2
                    && (choices.Items[1] as Item).id==future.id,"stale target refreshed without implicit selection");
                var refreshedSave=Find<Button>(q,"Save memory");
                Assert(refreshedSave.Text=="Save memory","visible and accessible labels match after refresh");
                refreshedSave.PerformClick();
                Assert(saves==0 && v.Data.events.Count==2 && choices.SelectedIndex==-1,"explicit choice required");
                choices.SelectedIndex=1;
                Find<Button>(q,"Add to memory").PerformClick();
                Assert(saves==1 && v.Data.events.Count==3 && v.Data.events.Last().target==future.id
                    && v.Data.events.Last().Content=="draft across midnight" && v.Data.events.Last().day==future.day,
                    "current explicit destination saved once");
            }
            using(var q=new Quick(v,()=>saves++,1,320,()=>now)){
                q.Show();Application.DoEvents();
                Find<TextBox>(q,"Note").Text="frozen retry";
                Find<ListBox>(q,"Destination").SelectedIndex=1;
                using(new FileStream(Path.Combine(PathOf("midnight"),"library.recall.lock"),FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None))
                    Find<Button>(q,"Add to memory").PerformClick();
                Assert(saves==1 && v.Data.events.Count==3 && Find<TextBox>(q,"Note").ReadOnly,"actual write failure pins intent");
                // Test-only observation of the synthetic pending candidate, no product hook.
                var pinned=(Item)typeof(Quick).GetField("pending",System.Reflection.BindingFlags.Instance |
                    System.Reflection.BindingFlags.NonPublic).GetValue(q);
                Assert(pinned!=null && pinned.target==future.id,"prepared candidate retained");
                string pinnedId=pinned.id,pinnedAt=pinned.at,pinnedHash=pinned.hash;
                now=now.AddDays(1);
                Find<Button>(q,"Retry").PerformClick();
                Assert(saves==2 && v.Data.events.Count==4 && v.Data.events.Last().target==future.id
                    && v.Data.events.Last().day==future.day && v.Data.events.Last().Content=="frozen retry"
                    && v.Data.events.Last().id==pinnedId && v.Data.events.Last().at==pinnedAt
                    && v.Data.events.Last().hash==pinnedHash,
                    "retry keeps exact original ID, timestamp, hash and destination across midnight");
            }
        }
        using(var v=new Vault(PathOf("ordered"))){
            v.Open(Pass);
            var stamp=new DateTimeOffset(2027,1,2,10,0,0,TimeSpan.Zero);
            var old=Item.Make(v.Data,null,Encoding.UTF8.GetBytes("order old"),"Note","text/plain","Note","Synthetic",stamp.AddDays(-1));
            var root=Item.Make(v.Data,null,Encoding.UTF8.GetBytes("order root"),"Note","text/plain","Note","Synthetic",stamp);
            root.at="2027-01-02T10:00:00Z";
            var newest=Item.Make(v.Data,root.id,Encoding.UTF8.GetBytes("order newest"),"Note","text/plain","Note","Synthetic",stamp.AddMilliseconds(100));
            newest.id="a";
            var equal=Item.Make(v.Data,null,Encoding.UTF8.GetBytes("order equal"),"Note","text/plain","Note","Synthetic",stamp.AddMilliseconds(100));
            equal.id="b";
            foreach(var item in new[]{old,root,equal,newest})v.Save(item);
            using(var home=new Timeline(v,()=>{},()=>{},1)){
                home.Show();Application.DoEvents();
                Find<TextBox>(home,"Search").Text="order";
                var list=Find<ListBox>(home,"Timeline");
                Assert(list.Items.Cast<Item>().Select(i=>i.id).SequenceEqual(new[]{newest.id,equal.id,root.id,old.id})
                    && Find<TextBox>(home,"Capture detail").Text=="order newest","parsed search order, ordinal tie and actual hit");
                Assert(home.Controls.OfType<Label>().Any(l=>l.Text.Contains(newest.day+"   "+newest.time)),"selected actual capture date and time");
                home.Close();
            }
        }
    }

    // Invoke only the app's managed drop handler with a generated path.
    // This exercises post-delivery behavior independently of shell/OLE routing.
    static void Attachment(){
        string file=PathOf("sample.bin");
        File.WriteAllBytes(file,Bytes);
        using(var v=new Vault(PathOf("attachment"))){
            v.Open(Pass);
            int saves=0;
            using(var q=new Quick(v,()=>saves++,1,320)){
                q.Show();Application.DoEvents();
                var ole=new DataObject(DataFormats.FileDrop,new[]{file});
                var drop=new DragEventArgs(ole,0,0,0,DragDropEffects.Copy,DragDropEffects.Copy);
                typeof(Control).GetMethod("OnDragDrop",System.Reflection.BindingFlags.Instance |
                    System.Reflection.BindingFlags.NonPublic).Invoke(q,new object[]{drop});
                Assert(Find<TextBox>(q,"Note").Text=="sample.bin","synthetic drop preview");
                Find<Button>(q,"Save memory").PerformClick();
                Assert(saves==1 && v.Data.events.Single().Original.SequenceEqual(Bytes),"attachment UI commit");
            }
            v.Dispose();
            v.Open(Pass);
            v.Export(v.Data.events.Single(),PathOf("from-view.bin"));
            Assert(File.ReadAllBytes(PathOf("from-view.bin")).SequenceEqual(Bytes),"attachment view reopen and export");
        }
    }
    static void Menu(){
        string root=PathOf("menu");
        using(var shell=new Resident(root,1,448)){
            try{
                shell.Open(false);
                Application.DoEvents();
                foreach(TextBox box in shell.Gate.Controls.OfType<TextBox>())box.Text=Pass;
                Find<Button>(shell.Gate,"Create library").PerformClick();
                Application.DoEvents();
                shell.Home.Close();
                Application.DoEvents();
                Assert(shell.Home.IsDisposed && Application.OpenForms.Count==0,"Today destroyed");
                shell.CaptureCommand.PerformClick();
                Application.DoEvents();
                var editor=shell.Editor;
                shell.CaptureCommand.PerformClick();
                Assert(editor.Visible && editor==shell.Editor,"single menu-command view");
                Find<TextBox>(editor,"Note").Text=Note;
                Find<Button>(editor,"Save memory").PerformClick();
                Application.DoEvents();
                Assert(editor.IsDisposed,"saved and destroyed quick view");
                shell.Lock();
                shell.CaptureCommand.PerformClick();
                Assert(shell.Editor==null && shell.Gate.Visible,"locked menu gates capture");
                using(var reopened=new Vault(root)){
                    reopened.Open(Pass);
                    Assert(reopened.Data.events.Count==1 && reopened.Data.events[0].Content==Note,
                        "one durable menu-command note");
                }
            }finally{shell.ExitThread();}
        }
    }
    static void Exchange(){
        using(var v=new Vault(PathOf("from-js"))){
            v.Open(Pass,PathOf("javascript.recall"));
            var items=v.Data.events;
            Assert(items.Count==3 && items[2].source=="Browser" && items[2].Content=="From JS · 東京"
                && items[1].Original.SequenceEqual(Bytes) && items[1].target==items[0].id,"JS to native exchange");
        }
    }
    static void Capacity(bool exerciseUi=false){
        using(var v=new Vault(PathOf("capacity"))){
            v.Open(Pass);
            var payload=new byte[Vault.MaxItem];
            for(int i=0;i<2;i++)v.Save(Item.Make(v.Data,null,payload,"large","application/octet-stream","File","Windows"));
            var file=PathOf("capacity/library.recall");
            var before=Item.Hash(File.ReadAllBytes(file));
            bool prepared=false;
            Reject(()=>v.Save(Item.Make(v.Data,null,payload,"third","application/octet-stream","File","Windows"),()=>prepared=true),"snapshot cap");
            Assert(!prepared && v.Data.events.Count==2 && before==Item.Hash(File.ReadAllBytes(file)),"cap refusal before retry pin preserved snapshot");
            if(exerciseUi){
                var large=PathOf("oversize.bin");
                var small=PathOf("smaller.bin");
                File.WriteAllBytes(large,payload);
                File.WriteAllBytes(small,Bytes);
                int saves=0;
                using(var q=new Quick(v,()=>saves++,1,320)){
                    q.Show();Application.DoEvents();
                    Action<string> drop=path=>{
                        var ole=new DataObject(DataFormats.FileDrop,new[]{path});
                        var args=new DragEventArgs(ole,0,0,0,DragDropEffects.Copy,DragDropEffects.Copy);
                        typeof(Control).GetMethod("OnDragDrop",System.Reflection.BindingFlags.Instance |
                            System.Reflection.BindingFlags.NonPublic).Invoke(q,new object[]{args});
                    };
                    drop(large);
                    Find<Button>(q,"Save memory").PerformClick();
                    Assert(saves==0 && v.Data.events.Count==2 && before==Item.Hash(File.ReadAllBytes(file))
                        && Find<ListBox>(q,"Destination").Enabled && Find<Button>(q,"Remove file").Enabled
                        && q.Controls.OfType<Label>().Any(l=>l.Text.Contains("Library capacity reached")),
                        "capacity rejection leaves original and destination editable");
                    Find<Button>(q,"Remove file").PerformClick();
                    drop(small);
                    Find<Button>(q,"Save memory").PerformClick();
                    Assert(saves==1 && v.Data.events.Count==3 && v.Data.events.Last().Original.SequenceEqual(Bytes)
                        && v.Data.events.Take(2).All(e=>e.Original.SequenceEqual(payload)),
                        "smaller replacement saved once and prior originals preserved");
                }
            }
        }
    }
    [STAThread] static int Main(string[] args){
        try{
            dir=Path.GetFullPath(args.Last());
            if(args.Length==2&&args[0]=="exchange"&&!Directory.Exists(PathOf("from-js"))){Exchange();return 0;}
            if(args.Length==2&&args[0]=="capacity"&&!Directory.Exists(PathOf("capacity"))){Capacity();return 0;}
            if(args.Length==2&&args[0]=="capacity-ui"&&!Directory.Exists(PathOf("capacity"))){
                Program.SetProcessDPIAware();Application.EnableVisualStyles();Capacity(true);return 0;
            }
            if(args.Length==2&&args[0]=="review-ui"&&!Directory.Exists(dir)){
                Directory.CreateDirectory(dir);
                Program.SetProcessDPIAware();Application.EnableVisualStyles();MidnightAndSearch();return 0;
            }
            if(args.Length==2&&args[0]=="seed"&&!Directory.Exists(PathOf("native"))){Seed();return 0;}
            if(args.Length!=1 || Directory.Exists(dir))throw new IOException("Use a fresh test directory");
            Directory.CreateDirectory(dir);
            Check();
            Program.SetProcessDPIAware();
            Application.EnableVisualStyles();
            ExerciseForms(1,320);
            ExerciseForms(1.5f,448);
            Attachment();
            Menu();
            return 0;
        }catch(Exception ex){Console.Error.WriteLine(ex);return 1;}
    }
}
}
