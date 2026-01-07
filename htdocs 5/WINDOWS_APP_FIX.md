
# 🛡️ Fixing "Not Commonly Downloaded" Error for Windows

When you build an app with **PyInstaller**, browsers like Microsoft Edge and Google Chrome often show a "scary" warning because your new EXE doesn't have a "Reputation" yet.

Here is the professional way to fix this Properly:

## 1. Add Professional Metadata (DONE)
Windows flags apps that have no "Product Name" or "Company Name". 
- I have created `file_version_info.txt` with your company details.
- I have created `build_windows.py` which injects this information into your EXE.
- **Why this helps:** It makes your app look "Signed" and professional rather than an "Unknown script".

## 2. Manual Reputation Clearing (CRITICAL)
Microsoft SmartScreen is a database. You can manually tell them your app is safe to bypass the "Not commonly downloaded" warning immediately.

1. Go to: **[Microsoft Security Intelligence - File Submission](https://www.microsoft.com/en-us/wdsi/filesubmission)**
2. Select **"Software Developer"**.
3. Upload your compiled `GlobleXGPT.exe`.
4. Select **"I believe this file is not malware"**.
5. Microsoft will analyze it and clear it in their database within 24-48 hours. **This is the ONLY way to fix it without paying for a certificate.**

## 3. Use an Installer (Recommended)
Browsers trust `.msi` or `.exe` installers (like those made with **Inno Setup**) much more than single-file PyInstaller EXEs.
- Wrap your PyInstaller EXE inside an **Inno Setup** installer.
- This creates a "standard" installation experience that Windows prefers.

## 4. Code Signing (Professional/Paid Option)
The real "automatic" fix used by large companies is a **Code Signing Certificate**.
- You buy a certificate from a provider like **DigiCert** or **Sectigo**.
- You use a tool called `signtool` to sign your EXE.
- This instantly tells Windows exactly who you are, and the warning disappears instantly.

### How to run the new Fix:
1. Make sure PyInstaller is installed: `pip install pyinstaller`
2. Run the build script I made for you: `python build_windows.py`
3. Use the output in the `dist/` folder to submit to Microsoft.
