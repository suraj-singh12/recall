using System;
using System.Linq;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Globalization;
using System.Text;
using System.Runtime.InteropServices;
using System.Runtime.CompilerServices;

[assembly: InternalsVisibleTo("TrialTests")]
namespace Recall {
// WinForms layout, focus ring and native process lifetime adapted from the Windows RCL0 trial.
internal class Surface : Form {
    internal static readonly Color Green=Color.FromArgb(23,106,85), Ink=Color.FromArgb(32,43,41),
        Paper=Color.FromArgb(251,252,250), Muted=Color.FromArgb(84,102,95),
        Line=Color.FromArgb(220,227,222), Rose=Color.FromArgb(153,41,38);
    protected readonly float ScaleFactor;
    protected int Px(int n){return (int)Math.Round(n*ScaleFactor);}
    protected Font Type(int size,bool bold=false){
        return new Font("Segoe UI",Px(size),bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);
    }
    protected Surface(string title,int w,int h,float zoom){
        using(var g=CreateGraphics())ScaleFactor=g.DpiX/96f*zoom;
        Text="Recall · "+title;
        AutoScaleMode=AutoScaleMode.None;
        StartPosition=FormStartPosition.CenterScreen;
        BackColor=Paper;
        ForeColor=Ink;
        Font=Type(14);
        DoubleBuffered=true;
        AutoScroll=true;
        var bounds=Screen.FromPoint(Cursor.Position).WorkingArea;
        ClientSize=new Size(Math.Min(bounds.Width-Px(32),Px(w)),Math.Min(bounds.Height-Px(64),Px(h)));
        MinimumSize=new Size(Px(310),Px(300));
    }
    protected T Put<T>(T c,string label,int x,int y,int w,int h) where T:Control {
        c.SetBounds(Px(x),Px(y),Px(w),Px(h));
        c.AccessibleName=label;
        c.TabIndex=Controls.Count;
        Controls.Add(c);
        return c;
    }
    protected Label Caption(string text,int x,int y,int w,int h,int size=14,bool bold=false){
        return Put(new Label{Text=text,Font=Type(size,bold),UseMnemonic=false,
            TextAlign=ContentAlignment.MiddleLeft,ForeColor=bold?Ink:Muted,AutoEllipsis=true},text,x,y,w,h);
    }
    protected Label Feedback(int x,int y,int w,int h){
        var l=Caption("",x,y,w,h);
        l.AccessibleRole=AccessibleRole.StatusBar;
        l.TextChanged+=(s,e)=>l.AccessibleName="Status "+l.Text;
        return l;
    }
    protected static void Say(Label label,string text,bool error=false){
        label.ForeColor=error?Rose:Green;
        label.Text=text;
    }
    class ActionButton : Button {
        internal bool MainAction;
        protected override void OnPaint(PaintEventArgs e){
            e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
            e.Graphics.Clear(Parent.BackColor);
            var rect=Rectangle.Inflate(ClientRectangle,-3,-3);
            int d=Height*2/5;
            Color fg=Enabled?(MainAction?Color.White:Ink):Muted;
            Color bg=Enabled && MainAction?Green:Color.White;
            using(var path=new GraphicsPath())
            using(var brush=new SolidBrush(bg))
            using(var pen=new Pen(MainAction && Enabled?Green:Muted)){
                path.AddArc(rect.X,rect.Y,d,d,180,90);
                path.AddArc(rect.Right-d,rect.Y,d,d,270,90);
                path.AddArc(rect.Right-d,rect.Bottom-d,d,d,0,90);
                path.AddArc(rect.X,rect.Bottom-d,d,d,90,90);
                path.CloseFigure();
                e.Graphics.FillPath(brush,path);
                e.Graphics.DrawPath(pen,path);
            }
            if(Focused)using(var p=new Pen(Ink,2))e.Graphics.DrawRectangle(p,Rectangle.Inflate(ClientRectangle,-1,-1));
            TextRenderer.DrawText(e.Graphics,Text,Font,rect,fg,TextFormatFlags.HorizontalCenter|TextFormatFlags.VerticalCenter);
        }
    }
    protected Button Act(string name,int x,int y,int w,Action action,bool primary=false){
        var b=Put(new ActionButton{Text=name,Font=Type(14,true),FlatStyle=FlatStyle.Flat,
            Cursor=Cursors.Hand,MainAction=primary},name,x,y,w,44);
        b.Click+=(s,e)=>action();
        return b;
    }
    protected static string Today {get{return DateTime.Now.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture);}}
    protected static string Pick(string title){
        using(var d=new OpenFileDialog{Title=title,CheckFileExists=true,RestoreDirectory=true})
            return d.ShowDialog()==DialogResult.OK?d.FileName:null;
    }
}
internal sealed class Unlock : Surface {
    readonly Vault vault;
    readonly TextBox password,confirm;
    readonly Label status;
    readonly Button submit;
    readonly Action done;
    string backup;
    internal Unlock(Vault v,Action success,float zoom):base("Local library",400,436,zoom){
        vault=v;done=success;
        Caption("RECALL    /    WINDOWS",24,20,352,24,12,true);
        Caption(v.Exists?"Welcome back":"Local library",24,48,352,44,27,true);
        Caption(v.Exists?"Unlock your encrypted library on this PC.":"Choose at least 12 characters. Keep your passphrase safe. It cannot be recovered.",24,96,352,52);
        Caption("Passphrase",24,156,352,24,14,true);
        password=Put(new TextBox{UseSystemPasswordChar=true,MaxLength=1024},"Passphrase",24,184,352,32);
        if(!v.Exists){
            Caption("Confirm passphrase",24,220,352,24,14,true);
            confirm=Put(new TextBox{UseSystemPasswordChar=true,MaxLength=1024},"Confirm passphrase",24,248,352,32);
        }
        submit=Act(v.Exists?"Unlock":"Create library",21,300,160,Submit,true);
        if(!v.Exists)Act("Choose backup",192,300,186,delegate{
            string choice=Pick("Choose encrypted backup");
            if(choice==null)return;
            backup=choice;
            submit.Text=submit.AccessibleName="Restore";
            Say(status,"Enter and confirm the backup passphrase.");
            password.Focus();
        });
        status=Feedback(24,352,352,64);
        AcceptButton=submit;
        Shown+=(s,e)=>password.Focus();
    }
    void Submit(){
        if(confirm!=null && (password.Text!=confirm.Text || (backup==null && password.Text.Length<12))){
            Say(status,"Check that both passphrases match and meet the length requirement.",true);return;
        }
        try {vault.Open(password.Text,backup);}
        catch(Exception){
            Say(status,"Check the passphrase, library file and available storage. Nothing changed.",true);
            password.SelectAll();password.Focus();return;
        }
        password.Clear();
        if(confirm!=null)confirm.Clear();
        Close();done();
    }
}
internal sealed class Quick : Surface {
    readonly Vault vault;
    readonly TextBox note;
    readonly ListBox choices;
    readonly Button save,attach;
    readonly Label status,origin,dayLabel;
    readonly Action changed;
    readonly Func<DateTimeOffset> clock;
    Item pending;
    string file;
    internal Quick(Vault v,Action saved,float zoom,int width=448,Func<DateTimeOffset> now=null):base("Capture",width,512,zoom){
        vault=v;changed=saved;clock=now??(()=>DateTimeOffset.Now);
        int w=width-40;
        dayLabel=Caption("",20,12,w,24,12,true);
        Caption("Today",20,36,w,44,28,true);
        origin=Caption("Note  ·  Windows",20,86,w,26,14,true);
        note=Put(new TextBox{Multiline=true,MaxLength=200000,ScrollBars=ScrollBars.Vertical,AcceptsReturn=true},
            "Note",20,118,w,96);
        attach=Act("Attach file",17,220,136,SelectFile);
        Caption("Save to",20,272,w,24,14,true);
        choices=Put(new ListBox{IntegralHeight=false,BorderStyle=BorderStyle.FixedSingle},"Destination",20,302,w,94);
        save=Act("Save memory",17,410,158,Commit,true);
        choices.SelectedIndexChanged+=(s,e)=>UpdateSaveLabel();
        RefreshDestinations(clock(),true);
        CancelButton=Act("Cancel",180,410,100,Close);
        status=Feedback(20,458,w,48);
        Say(status,"Ctrl+Enter to save on this PC");
        KeyPreview=true;
        KeyDown+=(s,e)=>{if(e.Control&&e.KeyCode==Keys.Enter){e.SuppressKeyPress=true;Commit();}};
        Shown+=(s,e)=>note.Focus();
        AllowDrop=true;
        DragEnter+=(s,e)=>{if(pending==null && note.TextLength==0 && e.Data.GetDataPresent(DataFormats.FileDrop))
            e.Effect=DragDropEffects.Copy;};
        DragDrop+=(s,e)=>{
            var files=e.Data.GetData(DataFormats.FileDrop) as string[];
            if(files!=null && files.Length==1 && pending==null && note.TextLength==0)UseFile(files[0]);
            else Say(status,"Choose one file or one note at a time.",true);
        };
    }
    void UpdateSaveLabel(){
        save.Text=save.AccessibleName=pending!=null?"Retry":choices.SelectedIndex>0?"Add to memory":"Save memory";
    }
    void RefreshDestinations(DateTimeOffset now,bool selectNew){
        string day=now.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture);
        dayLabel.Text=dayLabel.AccessibleName=now.ToString("dddd d MMMM",CultureInfo.InvariantCulture).ToUpperInvariant();
        choices.Items.Clear();
        choices.Items.Add("New memory");
        foreach(var r in vault.Data.events.Where(a=>a.target==null && a.day==day).Reverse())choices.Items.Add(r);
        choices.SelectedIndex=selectNew?0:-1;
        // Clearing a ListBox may already have reset the index without notifying us.
        UpdateSaveLabel();
    }
    void SelectFile(){
        if(file!=null){UseFile(null);return;}
        if(note.TextLength!=0){Say(status,"Save or clear the note first.",true);return;}
        var path=Pick("Attach one original");
        if(path!=null)UseFile(path);
    }
    void UseFile(string path){
        file=path;
        note.Enabled=path==null;
        note.Text=path==null?"":Path.GetFileName(path);
        origin.Text=origin.AccessibleName=path==null?"Note  ·  Windows":"File  ·  Windows";
        attach.Text=attach.AccessibleName=path==null?"Attach file":"Remove file";
    }
    void Commit(){
        if(!save.Enabled)return;
        save.Enabled=false;
        try {
            if(pending==null){
                if(file==null && String.IsNullOrWhiteSpace(note.Text)){
                    Say(status,"Write a note or choose one file.",true);return;
                }
                var now=clock();
                var day=now.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture);
                if(choices.SelectedIndex<0){
                    Say(status,"Choose a destination to save your draft.",true);return;
                }
                var root=choices.SelectedItem as Item;
                if(root!=null && !vault.Data.events.Any(e=>e.id==root.id && e.target==null && e.day==day)){
                    RefreshDestinations(now,false);
                    choices.Focus();
                    Say(status,"That memory is from a previous day. Choose a destination to save your draft.",true);return;
                }
                var bytes=file==null?new UTF8Encoding(false,true).GetBytes(note.Text):Vault.Read(file,Vault.MaxItem);
                var candidate=Item.Make(vault.Data,root==null?null:root.id,bytes,file==null?"Note":Path.GetFileName(file),
                    file==null?"text/plain":"application/octet-stream",file==null?"Note":"File","Windows",now);
                vault.Save(candidate,()=>pending=candidate);
            }else vault.Save(pending);
        } catch(Exception error){
            if(pending!=null){
                note.ReadOnly=true;choices.Enabled=attach.Enabled=AllowDrop=false;
                UpdateSaveLabel();
                Say(status,"Save unconfirmed. Retry this capture or cancel and reopen the library.",true);
            }else if(error is LibraryCapacityException) Say(status,error.Message,true);
            else Say(status,"Could not prepare the capture. Check the original and destination.",true);
            return;
        } finally {save.Enabled=true;}
        Close();changed();
    }
}
}
