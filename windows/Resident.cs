using System;
using System.IO;
using System.Windows.Forms;
using System.Drawing;
using System.Runtime.InteropServices;

namespace Recall {
internal sealed class Shortcuts : NativeWindow, IDisposable {
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr handle,int id,uint mods,uint key);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr handle,int id);
    readonly Action<bool> open;
    internal readonly bool Capture,Today;
    internal Shortcuts(Action<bool> request){
        open=request;
        CreateHandle(new CreateParams{Parent=new IntPtr(-3)});
        Capture=RegisterHotKey(Handle,1,0x4007,(uint)Keys.F9);
        Today=RegisterHotKey(Handle,2,0x4007,(uint)Keys.F10);
    }
    protected override void WndProc(ref Message m){
        if(m.Msg==0x312)open(m.WParam.ToInt32()==1);
        else base.WndProc(ref m);
    }
    public void Dispose(){
        if(Capture)UnregisterHotKey(Handle,1);
        if(Today)UnregisterHotKey(Handle,2);
        DestroyHandle();
    }
}

internal sealed class Resident : ApplicationContext {
    readonly Vault vault;
    readonly Shortcuts keys;
    readonly NotifyIcon tray;
    readonly float zoom;
    readonly int width;
    internal readonly ToolStripMenuItem CaptureCommand;
    internal Timeline Home;
    internal Quick Editor;
    internal Unlock Gate;
    bool wanted;
    internal Resident(string root,float scale,int quickWidth){
        vault=new Vault(root);
        zoom=scale;width=quickWidth;
        var menu=new ContextMenuStrip();
        CaptureCommand=new ToolStripMenuItem("Capture",null,(s,e)=>Open(true));
        menu.Items.Add(CaptureCommand);
        menu.Items.Add("Today",null,(s,e)=>Open(false));
        menu.Items.Add("Lock",null,(s,e)=>Lock());
        menu.Items.Add("Quit",null,(s,e)=>ExitThread());
        tray=new NotifyIcon{Text="Recall · Local library",Icon=SystemIcons.Application,ContextMenuStrip=menu,Visible=true};
        tray.DoubleClick+=(s,e)=>Open(false);
        keys=new Shortcuts(Open);
        if(!keys.Capture||!keys.Today)menu.Items.Insert(0,new ToolStripMenuItem("Shortcut unavailable · use menu"){Enabled=false});
        CaptureCommand.ShortcutKeyDisplayString=keys.Capture?"Ctrl+Alt+Shift+F9":"";
    }
    internal void Open(bool quick){
        if(vault.Data==null){
            wanted=quick;
            if(Gate==null || Gate.IsDisposed){
                Gate=new Unlock(vault,()=>Open(wanted),zoom);
                Gate.Show();
            }
            Gate.Activate();return;
        }
        if(quick){
            if(Editor==null || Editor.IsDisposed){
                Editor=new Quick(vault,Saved,zoom,width);
                Editor.Show();
            }
            Editor.WindowState=FormWindowState.Normal;
            Editor.Activate();
        }else{
            if(Home==null || Home.IsDisposed){
                Home=new Timeline(vault,()=>Open(true),Lock,zoom);
                Home.Show();
            }
            Home.WindowState=FormWindowState.Normal;
            Home.Activate();
        }
    }
    void Saved(){
        if(Home!=null&&!Home.IsDisposed)Home.RefreshList(true);
        else tray.ShowBalloonTip(1800,"Recall","Saved on this device",ToolTipIcon.Info);
    }
    internal void Lock(){
        foreach(var f in new Form[]{Editor,Home,Gate})if(f!=null&&!f.IsDisposed)f.Close();
        Editor=null;Home=null;Gate=null;
        vault.Dispose();
    }
    protected override void ExitThreadCore(){
        Lock();
        keys.Dispose();
        tray.Visible=false;tray.ContextMenuStrip.Dispose();tray.Dispose();
        base.ExitThreadCore();
    }
}

internal static class Program {
    [DllImport("user32.dll")] internal static extern bool SetProcessDPIAware();
    [STAThread] static int Main(string[] args){
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        if(args.Length>2 || (args.Length==2 && args[1]!="--large" && args[1]!="--narrow"))return 2;
        string root=args.Length>0?Path.GetFullPath(args[0]):Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"Trial");
        try{
            using(var shell=new Resident(root,args.Length==2&&args[1]=="--large"?1.5f:1,
                args.Length==2&&args[1]=="--narrow"?320:448)){
                shell.Open(false);
                Application.Run(shell);
            }
            return 0;
        }catch(Exception){
            MessageBox.Show("Unable to start Recall. Check the local trial folder.","Recall");
            return 1;
        }
    }
}
}
