// Disposable Windows capture view. The Rust parent owns the data and lifecycle.
using System;
using System.IO;
using System.Linq;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Collections.Generic;

class CaptureView : Form {
    static readonly Color Ink = Color.FromArgb(23,52,45);
    static readonly Color Green = Color.FromArgb(33,105,86);
    static readonly Color Muted = Color.FromArgb(70,89,97);
    static readonly Color Paper = Color.FromArgb(247,249,250);
    static readonly Color Border = Color.FromArgb(215,225,222);
    static readonly string Fixture = Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"fixture"));
    static readonly string[] Files = {"fixture.png","fixture.bin","unicode.txt"};
    readonly List<RadioButton> choices = new List<RadioButton>();
    readonly Label day, title, origin, preview, leaf, destination, feedback;
    readonly Button save, cancel;
    readonly Panel card;
    readonly float scale;
    readonly Process owner;
    readonly Stopwatch clock = Stopwatch.StartNew();
    long last = -1000;
    bool busy;
    string snapshot;
    int Px(int value) { return (int)Math.Round(value*scale); }

    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [STAThread]
    static void Main(string[] args) {
        if (args.Length != 2 || !Console.IsInputRedirected || !Console.IsOutputRedirected) return;
        SetProcessDPIAware();
        Application.EnableVisualStyles();
        Application.Run(new CaptureView(Process.GetProcessById(int.Parse(args[0])),args[1]));
    }

    static string Query(string command) {
        Console.WriteLine(command);
        Console.Out.Flush();
        string value = Console.ReadLine();
        if (value == null || value == "error") throw new IOException("Fixture refused");
        return value;
    }

    Label AddText(Control host, string value, int size, Color color, bool bold) {
        var label = new Label { Text=value, ForeColor=color, AutoSize=false, BackColor=Color.Transparent,
            Font=new Font("Segoe UI",Px(size),bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel),
            TextAlign=ContentAlignment.MiddleLeft, UseMnemonic=false };
        host.Controls.Add(label);
        return label;
    }

    static GraphicsPath Rounded(Rectangle box, int radius) {
        var p = new GraphicsPath();
        int d=radius*2;
        p.AddArc(box.Left,box.Top,d,d,180,90);
        p.AddArc(box.Right-d,box.Top,d,d,270,90);
        p.AddArc(box.Right-d,box.Bottom-d,d,d,0,90);
        p.AddArc(box.Left,box.Bottom-d,d,d,90,90);
        p.CloseFigure();
        return p;
    }

    class ActionButton : Button {
        public bool Primary;
        protected override void OnPaint(PaintEventArgs e) {
            e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
            e.Graphics.Clear(Color.White);
            var box=Rectangle.Inflate(ClientRectangle,-3,-3);
            using (var shape=Rounded(box,Height/5))
            using (var fill=new SolidBrush(Primary?Green:Color.White))
            using (var edge=new Pen(Primary?Green:Muted)) {
                e.Graphics.FillPath(fill,shape);
                e.Graphics.DrawPath(edge,shape);
            }
            if (Focused) using(var ring=Rounded(Rectangle.Inflate(ClientRectangle,-1,-1),Height/5))
                using(var pen=new Pen(Ink,2)) e.Graphics.DrawPath(pen,ring);
            TextRenderer.DrawText(e.Graphics,Text,Font,box,Primary?Color.White:Ink,
                TextFormatFlags.HorizontalCenter|TextFormatFlags.VerticalCenter);
        }
    }
    Button Action(string name, bool primary) {
        var b=new ActionButton {Text=name, AccessibleName=name, Primary=primary,
            TabIndex=primary?100:101, Font=new Font("Segoe UI",Px(14),FontStyle.Bold,GraphicsUnit.Pixel),
            FlatStyle=FlatStyle.Flat, Cursor=Cursors.Hand};
        card.Controls.Add(b);
        return b;
    }

    CaptureView(Process parent,string mode) {
        owner=parent;
        using (var g=CreateGraphics()) scale=g.DpiX/96f*(mode=="--native-large"?1.5f:1f);
        AutoScaleMode=AutoScaleMode.None;
        Text="Recall · Windows capture";
        BackColor=Paper;
        DoubleBuffered=true;
        StartPosition=FormStartPosition.Manual;
        Location=new Point(Px(100),Px(100));
        AutoScroll=true;
        ClientSize=new Size(Px(mode=="--native-narrow"?320:440),Px(360));
        MinimumSize=new Size(Px(314),Px(300));
        day=AddText(this,DateTime.Now.ToString("dddd d MMMM",System.Globalization.CultureInfo.InvariantCulture).ToUpperInvariant(),12,Muted,true);
        title=AddText(this,"Today",28,Ink,true);
        card=new Panel {BackColor=Color.White,TabIndex=0,AccessibleName="Capture"};
        Controls.Add(card);
        card.Paint+=(s,e)=>{
            e.Graphics.SmoothingMode=SmoothingMode.AntiAlias;
            using(var path=Rounded(Rectangle.Inflate(card.ClientRectangle,-1,-1),Px(12)))
            using(var pen=new Pen(Border)){
                e.Graphics.Clear(Paper);
                e.Graphics.FillPath(Brushes.White,path);
                e.Graphics.DrawPath(pen,path);
            }
        };
        origin=AddText(card,"Note  ·  Windows",14,Muted,true);
        preview=AddText(card,"नमस्ते · café · 東京",17,Ink,false);
        leaf=AddText(card,"🌱",17,Green,false);
        leaf.Font=new Font("Segoe UI Emoji",Px(17),FontStyle.Regular,GraphicsUnit.Pixel);
        leaf.AccessibleName="Seedling";
        preview.AccessibleName="नमस्ते · café · 東京 🌱";
        destination=AddText(card,"Save to",14,Ink,true);
        save=Action("Save memory",true);
        cancel=Action("Cancel",false);
        save.Click+=(s,e)=>Commit(new[]{"button"});
        cancel.Click+=(s,e)=>{ if(!busy){Query("cancel");Close();} };
        CancelButton=cancel;
        feedback=AddText(this,"",14,Green,false);
        feedback.AccessibleRole=AccessibleRole.StatusBar;
        feedback.AccessibleName="Save status";
        feedback.TextChanged+=(s,e)=>feedback.AccessibleName="Save status: "+feedback.Text;
        AllowDrop=true;
        DragEnter+=(s,e)=>e.Effect=GetFiles(e)==null?DragDropEffects.None:DragDropEffects.Copy;
        DragDrop+=(s,e)=>{
            var names=GetFiles(e);
            if(names!=null) Commit(names);
        };
        Reload();
        Resize+=(s,e)=>Arrange();
        Activated+=(s,e)=>{if(!busy && Visible) Reload();};
        Shown+=(s,e)=>{
            owner.EnableRaisingEvents=true;
            owner.Exited+=(a,b)=>Application.Exit();
            if(owner.HasExited){Close();return;}
            Arrange();
            choices[0].Focus();
            Console.WriteLine("ready");
            Console.Out.Flush();
        };
    }

    string[] GetFiles(DragEventArgs e) {
        var paths=e.Data.GetData(DataFormats.FileDrop,false) as string[];
        if(paths==null || paths.Length<1 || paths.Length>3 || paths.Distinct().Count()!=paths.Length)
            return null;
        foreach(string file in paths)
            if(!Files.Contains(Path.GetFileName(file)) ||
               !String.Equals(Path.GetDirectoryName(file),Fixture,StringComparison.OrdinalIgnoreCase))
                return null;
        return paths.Select(p=>Path.GetFileName(p)).ToArray();
    }

    void Choice(string text,string id,bool selected) {
        var option=new RadioButton {Text=text,AccessibleName=text,Tag=id,TabIndex=choices.Count,
            AutoSize=false,Font=new Font("Segoe UI",Px(14),GraphicsUnit.Pixel),ForeColor=Ink,
            BackColor=Color.White,Checked=selected,TabStop=selected};
        option.CheckedChanged+=(s,e)=>{if(option.Checked) save.Text=id=="new"?"Save memory":"Add to memory";save.AccessibleName=save.Text;};
        choices.Add(option);
        card.Controls.Add(option);
    }

    void Reload() {
        string[] parts;
        try {
            string current=Query("list");
            if(current==snapshot && save.Enabled)return;
            snapshot=current;
            parts=current.Split(new[]{' '},StringSplitOptions.RemoveEmptyEntries); }
        catch(IOException){feedback.Text="Could not verify saved items";save.Enabled=false;return;}
        bool restoreFocus=choices.Any(r=>r.Focused);
        string prior=choices.Where(r=>r.Checked).Select(r=>(string)r.Tag).FirstOrDefault()??"new";
        foreach(var item in choices) item.Dispose();
        choices.Clear();
        Choice("New memory","new",prior=="new");
        for(int i=1;i<parts.Length;i++){
            var pair=parts[i].Split(':');
            Choice("Today · Memory "+i+"  ("+pair[1]+")",pair[0],prior==pair[0]);
        }
        if(!choices.Any(r=>r.Checked))choices[0].Checked=true;
        save.Text=choices[0].Checked?"Save memory":"Add to memory";
        save.AccessibleName=save.Text;
        save.Enabled=true;
        feedback.Text=parts[0]+" saved on this device";
        if(choices.Count>1 && ClientSize.Height==Px(360)) ClientSize=new Size(ClientSize.Width,Px(464));
        if(restoreFocus)choices.First(r=>r.Checked).Focus();
        Arrange();
    }

    void Commit(string[] sources) {
        if(busy || !save.Enabled || clock.ElapsedMilliseconds-last<SystemInformation.DoubleClickTime) return;
        busy=true;
        var target=(string)choices.First(r=>r.Checked).Tag;
        int written=0;
        try {
            foreach(string name in sources) {
                string id=Guid.NewGuid().ToString("N");
                string reply=Query("save "+id+" "+target+" "+name);
                if(reply!="Saved" && reply!="Reopened")throw new IOException();
                written++;
                if(target=="new") target=id;
            }
            bool append=!choices[0].Checked;
            choices[0].Checked=true;
            Reload();
            if (save.Enabled) feedback.Text=(append?"Added to memory":"New memory saved")+" · "+written;
        } catch(IOException) {
            feedback.Text=written==0?"Could not save":"Saved "+written+" · remaining files failed";
        } finally {
            last=clock.ElapsedMilliseconds;
            busy=false;
            save.Focus();
        }
    }

    void Arrange() {
        int pad=Px(16), width=Math.Min(ClientSize.Width-2*pad,Px(620));
        int x=(ClientSize.Width-width)/2;
        int y=pad+AutoScrollPosition.Y;
        day.SetBounds(x,y,width,Px(20));
        title.SetBounds(x,y+Px(20),width,Px(44));
        int inside=width-2*pad;
        origin.SetBounds(pad,pad,inside,Px(24));
        int textWidth=Math.Min(inside-Px(32),preview.PreferredWidth);
        preview.SetBounds(pad,Px(44),textWidth,Px(32));
        leaf.SetBounds(pad+textWidth,Px(44),Px(32),Px(32));
        destination.SetBounds(pad,Px(88),inside,Px(24));
        int pos=Px(116);
        foreach(var radio in choices) {
            radio.SetBounds(pad,pos,inside,Px(32));pos+=Px(32);
        }
        pos+=Px(12);
        save.SetBounds(pad-3,pos,Px(142),Px(46));
        cancel.SetBounds(pad+Px(150),pos,Px(88),Px(46));
        card.SetBounds(x,y+Px(76),width,pos+Px(62));
        feedback.SetBounds(x,card.Bottom+Px(8),width,Px(32));
        card.Invalidate();
    }
}
