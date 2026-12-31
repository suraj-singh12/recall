using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Globalization;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Runtime.Serialization;
using System.Runtime.Serialization.Json;
using System.Xml;

namespace Recall {
[DataContract]
internal sealed class Envelope {
    [DataMember(IsRequired=true)] public int version=1;
    [DataMember(IsRequired=true)] public string salt,iv,cipher;
}
[DataContract]
internal sealed class Library {
    [DataMember(IsRequired=true)] public string account=Guid.NewGuid().ToString();
    [DataMember(IsRequired=true)] public string device=Guid.NewGuid().ToString();
    [DataMember(IsRequired=true)] public List<Item> events=new List<Item>();
}
[DataContract]
internal sealed class Item {
    [DataMember(IsRequired=true)] public string id,account,device,target,at,day,time,name,mime,source,kind,hash,data;
    public string Group { get {return target??id;} }
    public byte[] Original {get {return Convert.FromBase64String(data);} }
    public string Content {get {return kind=="Note"||kind=="Link"?Encoding.UTF8.GetString(Original):name;} }
    public string Title {get {
        var s=Content.Replace('\n',' ').Replace('\r',' ').Trim();
        return s.Length>48?s.Substring(0,47)+"…":s;
    }}
    public override string ToString(){return time+"   "+kind+"   "+Title;}
    public bool Matches(string text){
        if(String.IsNullOrWhiteSpace(text))return true;
        return String.Join(" ",Content,day,time,kind,source,device,name,mime).Normalize()
            .IndexOf(text.Trim().Normalize(),StringComparison.OrdinalIgnoreCase)>=0;
    }
    public static string Hash(byte[] b) {
        using(var sha=SHA256.Create()) return BitConverter.ToString(sha.ComputeHash(b)).Replace("-","").ToLowerInvariant();
    }
    public static Item Make(Library lib,string target,byte[] b,string name,string mime,string kind,string source,DateTimeOffset? captureTime=null) {
        if(b.Length<1||b.Length>Vault.MaxItem)throw new InvalidDataException("Use 1 byte to 8 MiB.");
        var now=captureTime??DateTimeOffset.Now;
        return new Item {id=Guid.NewGuid().ToString(),account=lib.account,device=lib.device,target=target,
            at=now.UtcDateTime.ToString("yyyy-MM-dd'T'HH:mm:ss.fff'Z'",CultureInfo.InvariantCulture),
            day=now.ToString("yyyy-MM-dd",CultureInfo.InvariantCulture),time=now.ToString("HH:mm",CultureInfo.InvariantCulture),
            name=name,mime=mime,source=source,kind=kind,hash=Hash(b),data=Convert.ToBase64String(b)};
    }
}

internal sealed class LibraryCapacityException : IOException {
    internal LibraryCapacityException():base("Library capacity reached. Export a backup. Nothing saved."){}
}

internal sealed class Vault : IDisposable {
    internal const int MaxItem=8*1024*1024, Cap=32*1024*1024, MaxBox=44*1024*1024;
    readonly string path;
    byte[] secret,salt,snapshot;
    internal Library Data {get;private set;}
    internal Vault(string directory) {
        Directory.CreateDirectory(directory);
        path=Path.Combine(Path.GetFullPath(directory),"library.recall");
    }
    internal bool Exists {get{return File.Exists(path);} }
    static void Require(bool ok) {
        if(!ok)throw new InvalidDataException("Invalid library, capture or destination.");
    }
    static byte[] Encode<T>(T obj){
        using(var ms=new MemoryStream()){
            new DataContractJsonSerializer(typeof(T)).WriteObject(ms,obj);
            return ms.ToArray();
        }
    }
    static T Decode<T>(byte[] b) {
        var quotas=new XmlDictionaryReaderQuotas {MaxDepth=12,MaxStringContentLength=MaxBox,MaxArrayLength=MaxBox};
        using(var reader=JsonReaderWriterFactory.CreateJsonReader(b,quotas))
            return (T)new DataContractJsonSerializer(typeof(T)).ReadObject(reader);
    }
    internal static byte[] Read(string file,int max){
        using(var stream=new FileStream(file,FileMode.Open,FileAccess.Read,FileShare.Read)){
            Require(stream.Length>0 && stream.Length<=max);
            var b=new byte[(int)stream.Length];
            int n=0;
            while(n<b.Length){
                int m=stream.Read(b,n,b.Length-n);
                if(m==0)throw new EndOfStreamException();
                n+=m;
            }
            return b;
        }
    }
    static byte[] Binary(string text) {
        var b=Convert.FromBase64String(text);
        Require(Convert.ToBase64String(b)==text);
        return b;
    }
    static void Validate(Library lib) {
        Require(lib!=null && !String.IsNullOrWhiteSpace(lib.account) && !String.IsNullOrWhiteSpace(lib.device)
            && lib.events!=null && lib.events.Count<=10000);
        var ids=new Dictionary<string,Item>();
        foreach(var e in lib.events){
            Require(e!=null && !String.IsNullOrWhiteSpace(e.id) && !ids.ContainsKey(e.id) && e.account==lib.account
                && !String.IsNullOrWhiteSpace(e.device) && e.name!=null && e.mime!=null && e.source!=null
                && new[]{"Note","Link","Voice","Photo","File"}.Contains(e.kind));
            DateTime when;
            DateTimeOffset utc;
            Require(DateTime.TryParseExact(e.day+" "+e.time,"yyyy-MM-dd HH:mm",CultureInfo.InvariantCulture,DateTimeStyles.None,out when)
                && DateTimeOffset.TryParse(e.at,CultureInfo.InvariantCulture,DateTimeStyles.None,out utc));
            if(e.target!=null){
                Item root;
                Require(ids.TryGetValue(e.target,out root) && root.target==null && root.day==e.day);
            }
            var b=Binary(e.data);
            Require(b.Length>0 && b.Length<=MaxItem && Item.Hash(b)==e.hash);
            ids.Add(e.id,e);
        }
    }
    byte[] Seal(Library lib){
        var plain=Encode(lib);
        try {
            if(plain.Length>Cap)throw new LibraryCapacityException();
            var iv=Cng.Random(12);
            var cipher=Cng.Transform(secret,iv,plain,true);
            var output=Encode(new Envelope {iv=Convert.ToBase64String(iv),salt=Convert.ToBase64String(salt),
                cipher=Convert.ToBase64String(cipher)});
            Require(output.Length<=MaxBox);
            return output;
        } finally {Array.Clear(plain,0,plain.Length);}
    }
    internal void Open(string password,string restore=null){
        Require(secret==null);
        try {
            bool fresh=!Exists;
            if(restore!=null && !fresh)throw new IOException("Restore requires an empty library location.");
            Library lib;
            if(fresh && restore==null){
                Require(password.Length>=12);
                salt=Cng.Random(16);
                secret=Cng.Derive(password,salt);
                lib=new Library();
            } else {
                var bytes=Read(restore??path,MaxBox);
                var env=Decode<Envelope>(bytes);
                Require(env.version==1);
                salt=Binary(env.salt);
                Require(salt.Length==16);
                secret=Cng.Derive(password,salt);
                var plain=Cng.Transform(secret,Binary(env.iv),Binary(env.cipher),false);
                try{lib=Decode<Library>(plain);}finally{Array.Clear(plain,0,plain.Length);}
                Validate(lib);
                if(fresh)lib.device=Guid.NewGuid().ToString();
                else snapshot=bytes;
            }
            if(fresh)Write(lib);
            else Data=lib;
        } catch {Dispose();throw;}
    }
    // Exclusive sidecar serializes cooperating writers during compare and replace.
    FileStream Gate(){
        return new FileStream(path+".lock",FileMode.OpenOrCreate,FileAccess.ReadWrite,FileShare.None);
    }
    void Current(){
        if(snapshot==null?Exists:!Exists || !Read(path,MaxBox).SequenceEqual(snapshot))
            throw new IOException("Library changed. Lock and reopen.");
    }
    static void Publish(string file,byte[] bytes,bool replace) {
        string temp=file+"."+Guid.NewGuid().ToString("N")+".tmp";
        bool owned=false;
        try {
            using(var stream=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None)){
                owned=true;
                stream.Write(bytes,0,bytes.Length);
                stream.Flush(true);
            }
            if(replace)File.Replace(temp,file,null);
            else File.Move(temp,file);
            owned=false;
        } finally {if(owned) File.Delete(temp);}
    }
    void Write(Library lib,Action prepared=null) {
        Validate(lib);
        var next=Seal(lib);
        // Only a fully validated and sealed candidate is eligible to pin a retry.
        if(prepared!=null)prepared();
        using(Gate()){
            Current();
            Publish(path,next,snapshot!=null);
            Data=lib;
            snapshot=next;
        }
    }
    internal bool Save(Item item,Action prepared=null){
        Require(Data!=null && item!=null && item.account==Data.account && item.device==Data.device);
        var prior=Data.events.FirstOrDefault(e=>e.id==item.id);
        if(prior!=null){
            Require(Encode(prior).SequenceEqual(Encode(item)));
            using(Gate()) Current();
            return false;
        }
        var next=new Library{account=Data.account,device=Data.device,events=new List<Item>(Data.events)};
        next.events.Add(item);
        Write(next,prepared);
        return true;
    }
    internal void Backup(string file){
        Require(Data!=null);
        using(Gate()){Current();Publish(file,snapshot,false);}
    }
    internal void Export(Item item,string file){
        Require(Data!=null && Data.events.Contains(item));
        var b=item.Original;
        Require(Item.Hash(b)==item.hash);
        Publish(file,b,false);
    }
    public void Dispose(){
        if(secret!=null)Array.Clear(secret,0,secret.Length);
        secret=null;
        snapshot=null;
        Data=null;
    }
}
}
