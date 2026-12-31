using System;
using System.Linq;
using System.Drawing;
using System.Globalization;
using System.Windows.Forms;
using System.IO;

namespace Recall {
internal sealed class Timeline : Surface {
    readonly Vault vault;
    readonly TextBox query,body;
    readonly Label heading,glance,status,metadata,dayLabel;
    readonly ListBox list;
    readonly ComboBox devices;
    readonly DateTimePicker date;
    readonly Button original;
    internal Timeline(Vault v,Action capture,Action closeVault,float zoom):base("Today",900,598,zoom){
        vault=v;
        Caption("Recall",24,16,132,46,24,true);
        Caption("Search",174,16,68,46,14,true);
        query=Put(new TextBox(),"Search",246,26,312,30);
        Act("Capture",588,16,120,capture,true);
        Act("Lock",718,16,78,closeVault);
        Act("Backup",798,16,84,()=>Export(true));
        dayLabel=Caption("",24,70,500,20,12,true);
        heading=Caption("Today",24,90,400,38,26,true);
        glance=Caption("",24,126,852,28);
        date=Put(new DateTimePicker{Format=DateTimePickerFormat.Short,ShowCheckBox=true,
            MaxDate=DateTime.Today,Value=DateTime.Today,Checked=true},"Filter by day",24,168,166,32);
        devices=Put(new ComboBox{DropDownStyle=ComboBoxStyle.DropDownList},"Device",202,168,196,32);
        devices.FormattingEnabled=true;
        devices.Format+=(sender,e)=>{
            string id=e.ListItem as string;
            if(id!=null && id!="All devices")e.Value=DeviceLabel(id);
        };
        devices.Items.Add("All devices");
        foreach(string id in v.Data.events.Select(e=>e.device).Concat(new[]{v.Data.device}).Distinct())devices.Items.Add(id);
        devices.SelectedIndex=0;
        devices.DropDownWidth=Px(340);
        Caption("Timeline",24,214,374,30,16,true);
        list=Put(new ListBox{IntegralHeight=false,BorderStyle=BorderStyle.FixedSingle,DrawMode=DrawMode.OwnerDrawFixed,
            ItemHeight=Px(62)},"Timeline",24,252,374,284);
        list.DrawItem+=Draw;
        metadata=Caption("Select a capture",426,162,450,84);
        body=Put(new TextBox{Multiline=true,ReadOnly=true,BackColor=Color.White,ScrollBars=ScrollBars.Vertical,
            BorderStyle=BorderStyle.FixedSingle,Font=Type(16)},"Capture detail",426,252,450,224);
        original=Act("Export original",423,492,166,()=>Export(false));
        status=Feedback(24,544,852,44);
        list.SelectedIndexChanged+=(s,e)=>Detail();
        date.ValueChanged+=(s,e)=>RefreshList();
        devices.SelectedIndexChanged+=(s,e)=>RefreshList();
        query.TextChanged+=(s,e)=>{
            if(query.TextLength>0)date.Checked=false;
            RefreshList();
        };
        KeyPreview=true;
        KeyDown+=(s,e)=>{
            if(e.Control&&e.KeyCode==Keys.F){query.Focus();query.SelectAll();e.SuppressKeyPress=true;}
            if(e.KeyCode==Keys.Escape){query.Clear();date.Checked=true;RefreshList();query.Focus();e.SuppressKeyPress=true;}
        };
        Shown+=(s,e)=>query.Focus();
        RefreshList();
    }
    string DeviceLabel(string id){
        return id==vault.Data.device?"This PC":"Device · "+id.Substring(0,Math.Min(8,id.Length));
    }
    string MemoryName(Item entry){
        var root=vault.Data.events.First(i=>i.id==entry.Group);
        if(devices.SelectedIndex>0 && root.device!=(string)devices.SelectedItem)
            return "Memory from another device";
        return root.Title;
    }
    void Draw(object sender,DrawItemEventArgs e){
        if(e.Index<0)return;
        var entry=(Item)list.Items[e.Index];
        var box=e.Bounds;
        bool selected=(e.State&DrawItemState.Selected)!=0;
        using(var fill=new SolidBrush(selected?Color.FromArgb(228,240,232):Color.White))e.Graphics.FillRectangle(fill,box);
        var flags=TextFormatFlags.EndEllipsis|TextFormatFlags.SingleLine|TextFormatFlags.NoPrefix;
        var line=new Rectangle(box.X+Px(10),box.Y+Px(8),box.Width-Px(20),Px(24));
        using(var font=Type(14,true))TextRenderer.DrawText(e.Graphics,entry.Title,font,line,Ink,flags);
        line.Y+=Px(24);
        var subtitle=(date.Checked?"":entry.day+"  ")+entry.time+"  ·  "+entry.kind+
            (entry.target==null?"  ·  New memory":"  ·  "+MemoryName(entry));
        TextRenderer.DrawText(e.Graphics,subtitle,Font,line,Muted,flags);
        using(var pen=new Pen(Line))e.Graphics.DrawLine(pen,0,box.Bottom-1,box.Right,box.Bottom-1);
        e.DrawFocusRectangle();
    }
    void Detail(){
        var item=list.SelectedItem as Item;
        original.Enabled=item!=null;
        body.Text=item==null?"":item.Content;
        string info="Select a capture";
        if(item!=null){
            info=item.day+"   "+item.time+"  ·  "+item.kind+"  ·  "+item.source+
                "\r\n"+DeviceLabel(item.device)+"\r\nMemory  "+MemoryName(item);
        }
        metadata.Text=metadata.AccessibleName=info;
    }
    internal void RefreshList(bool saved=false){
        string day=date.Value.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture);
        dayLabel.Text=dayLabel.AccessibleName=date.Checked?date.Value.ToString("dddd d MMMM",CultureInfo.InvariantCulture).ToUpperInvariant():"SEARCH";
        heading.Text=heading.AccessibleName=!date.Checked?"All days":day==Today?"Today":day;
        var matches=vault.Data.events.Where(e=>(!date.Checked||e.day==day)
            &&(devices.SelectedIndex==0||e.device==(string)devices.SelectedItem)&&e.Matches(query.Text));
        // DateTimeOffset compares the actual instant, including fractional/plain imports.
        var items=(!date.Checked||!String.IsNullOrWhiteSpace(query.Text)
            ? matches.OrderByDescending(e=>DateTimeOffset.Parse(e.at,CultureInfo.InvariantCulture,DateTimeStyles.None))
                .ThenBy(e=>e.id,StringComparer.Ordinal)
            : matches.Reverse().OrderByDescending(e=>e.at,StringComparer.Ordinal)).ToArray();
        var groups=items.Select(e=>e.Group).Distinct().Count();
        glance.Text=glance.AccessibleName=groups+(groups==1?" memory":" memories")+"  ·  "+items.Length+
            (items.Length==1?" capture":" captures")+"     "+String.Join("   ·   ",items.GroupBy(e=>e.kind).Select(g=>g.Count()+" "+g.Key.ToLowerInvariant()+(g.Count()==1?"":"s")));
        list.BeginUpdate();
        list.Items.Clear();
        list.Items.AddRange(items);
        if(items.Length>0)list.SelectedIndex=0;
        list.EndUpdate();
        Detail();
        Say(status,saved?"Saved on this device":items.Length>0?"Uncheck the date for all days. Ctrl+F to search.":
            vault.Data.events.Count==0?"Capture your first memory.":"No captures match. Change the day, device or search.");
    }
    void Export(bool backup){
        using(var dlg=new SaveFileDialog{Title=backup?"Export encrypted backup":"Export decrypted original",
            RestoreDirectory=true,FileName=backup?"Recall-backup.recall":"Original.bin",OverwritePrompt=true}){
            if(dlg.ShowDialog()!=DialogResult.OK)return;
            try{
                if(backup)vault.Backup(dlg.FileName);
                else vault.Export((Item)list.SelectedItem,dlg.FileName);
                Say(status,backup?"Encrypted backup exported":"Original exported without encryption");
            }catch(Exception){Say(status,"Export failed. Choose a new filename and check storage.",true);}
        }
    }
}
}
