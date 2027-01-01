// Windows CNG, using the same encrypted envelope as app/library.mjs.
using System;
using System.Text;
using System.Runtime.InteropServices;
using System.Security.Cryptography;

namespace Recall {
internal static class Cng {
    const string Dll = "bcrypt.dll";
    [DllImport(Dll, CharSet=CharSet.Unicode)]
    static extern int BCryptOpenAlgorithmProvider(out IntPtr h,string name,string provider,int flags);
    [DllImport(Dll)] static extern int BCryptCloseAlgorithmProvider(IntPtr h,int flags);
    [DllImport(Dll)] static extern int BCryptDeriveKeyPBKDF2(IntPtr h,byte[] password,int n,byte[] salt,int m,ulong rounds,[Out] byte[] key,int size,int flags);
    [DllImport(Dll, CharSet=CharSet.Unicode)]
    static extern int BCryptSetProperty(IntPtr h,string property,byte[] value,int n,int flags);
    [DllImport(Dll)] static extern int BCryptGenerateSymmetricKey(IntPtr h,out IntPtr k,IntPtr obj,int n,byte[] key,int length,int flags);
    [DllImport(Dll)] static extern int BCryptDestroyKey(IntPtr k);
    [StructLayout(LayoutKind.Sequential)]
    struct Auth {
        public int size,version;
        public IntPtr nonce;
        public int nonceSize;
        public IntPtr aad;
        public int aadSize;
        public IntPtr tag;
        public int tagSize;
        public IntPtr context;
        public int contextSize,totalAad;
        public long totalData;
        public int flags;
    }
    [DllImport(Dll)] static extern int BCryptEncrypt(IntPtr key,byte[] input,int length,ref Auth auth,IntPtr iv,int ivSize,[Out] byte[] output,int max,out int written,int flags);
    [DllImport(Dll)] static extern int BCryptDecrypt(IntPtr key,byte[] input,int length,ref Auth auth,IntPtr iv,int ivSize,[Out] byte[] output,int max,out int written,int flags);

    static void Check(int code) {
        if(code!=0) throw new CryptographicException("Authentication or encryption failed.");
    }
    public static byte[] Random(int n) {
        byte[] b=new byte[n];
        using(var rng=RandomNumberGenerator.Create()) rng.GetBytes(b);
        return b;
    }
    public static byte[] Derive(string password,byte[] salt) {
        byte[] pass=new UTF8Encoding(false,true).GetBytes(password), result=new byte[32];
        IntPtr alg=IntPtr.Zero;
        try {
            Check(BCryptOpenAlgorithmProvider(out alg,"SHA256",null,8)); // HMAC
            Check(BCryptDeriveKeyPBKDF2(alg,pass,pass.Length,salt,salt.Length,600000,result,32,0));
            return result;
        } finally {
            Array.Clear(pass,0,pass.Length);
            if(alg!=IntPtr.Zero) BCryptCloseAlgorithmProvider(alg,0);
        }
    }
    public static unsafe byte[] Transform(byte[] secret,byte[] nonce,byte[] input,bool seal) {
        int n=input.Length-(seal?0:16);
        if(n<1 || n>Vault.Cap || nonce.Length!=12 || secret.Length!=32) throw new CryptographicException();
        var tag=new byte[16];
        if(!seal) Buffer.BlockCopy(input,n,tag,0,16);
        var aad=Encoding.UTF8.GetBytes("Recall.local.v1");
        var output=new byte[n+(seal?16:0)];
        IntPtr alg=IntPtr.Zero,key=IntPtr.Zero;
        try {
            Check(BCryptOpenAlgorithmProvider(out alg,"AES",null,0));
            byte[] mode=Encoding.Unicode.GetBytes("ChainingModeGCM\0");
            Check(BCryptSetProperty(alg,"ChainingMode",mode,mode.Length,0));
            Check(BCryptGenerateSymmetricKey(alg,out key,IntPtr.Zero,0,secret,32,0));
            fixed(byte* iv=nonce, extra=aad, mac=tag) {
                Auth info=new Auth {size=Marshal.SizeOf(typeof(Auth)),version=1,
                    nonce=(IntPtr)iv,nonceSize=12,aad=(IntPtr)extra,aadSize=aad.Length,tag=(IntPtr)mac,tagSize=16};
                int written;
                if(seal) Check(BCryptEncrypt(key,input,n,ref info,IntPtr.Zero,0,output,n,out written,0));
                else Check(BCryptDecrypt(key,input,n,ref info,IntPtr.Zero,0,output,n,out written,0));
                if(written!=n) throw new CryptographicException();
            }
            if(seal) Buffer.BlockCopy(tag,0,output,n,16);
            return output;
        } finally {
            if(key!=IntPtr.Zero) BCryptDestroyKey(key);
            if(alg!=IntPtr.Zero) BCryptCloseAlgorithmProvider(alg,0);
        }
    }
}
}
