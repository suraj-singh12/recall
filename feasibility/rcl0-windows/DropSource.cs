// Standalone synthetic OLE source. Start a real drag on the button.
// The source steps out of the way during the drag, revealing the proof below.
using System;
using System.IO;
using System.Windows.Forms;
using System.Drawing;

class DropSource : Form {
    [STAThread]
    static void Main() {
        Application.EnableVisualStyles();
        Application.Run(new DropSource());
    }

    DropSource() {
        Text = "RCL0 fixture source";
        StartPosition = FormStartPosition.Manual;
        Location = new Point(100,100);
        ClientSize = new Size(370,260);
        var button = new Button { Text = "Drag three synthetic files", Width = 210, Height = 48, Left = 16, Top = 16 };
        Controls.Add(button);
        button.MouseDown += (sender, e) => {
            if (e.Button != MouseButtons.Left) return;
            string dir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "fixture");
            string[] files = Array.ConvertAll(new []{"fixture.png","fixture.bin","unicode.txt"}, f => Path.Combine(dir,f));
            Opacity = 0;
            try {
                var result = DoDragDrop(new DataObject(DataFormats.FileDrop, files), DragDropEffects.Copy);
                button.Text = "OLE result " + result;
            } finally { Opacity = 1; }
        };
    }
}
