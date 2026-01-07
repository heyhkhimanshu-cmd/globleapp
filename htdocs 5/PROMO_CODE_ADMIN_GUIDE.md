# Promo Code Admin System - Documentation

## Overview
A secure admin system to dynamically change promo codes using a secret code.

---

## Secret Admin Code
**Secret Code:** `Abinav_9009`

⚠️ **IMPORTANT**: Keep this secret code confidential. Anyone with this code can change the promo code.

---

## How to Change Promo Code

### Step 1: Open Pro Plan Modal
1. Click on "Upgrade to Pro" button (gold button in header)
2. The Pro Plan modal will open

### Step 2: Access Admin Section
1. Scroll down to the bottom of the modal
2. Click on "🔐 Admin: Change Promo Code" to expand the section

### Step 3: Enter Credentials
1. **Secret Code**: Enter `Abinav_9009`
2. **New Promo Code**: Enter your desired new promo code (minimum 3 characters)

### Step 4: Update
1. Click "Update Promo Code" button
2. You'll see a success message: "✅ Promo code successfully updated to: [your code]"

---

## Current System

### Default Promo Code
- **Initial Code**: `HimanshuFree`
- This is set automatically when the page loads for the first time

### How It Works

1. **Storage**: Active promo code is stored in browser's `localStorage`
2. **Dynamic**: The promo code can be changed at any time using the admin panel
3. **Persistent**: The new promo code remains active until changed again
4. **Validation**: 
   - Secret code must match exactly: `Abinav_9009`
   - New promo code must be at least 3 characters long
   - Invalid codes show error messages

### User Experience

When a user enters a promo code:
- ✅ **Correct Code**: "Promo code applied! You are now a PRO member."
- ❌ **Wrong Code**: "Invalid promo code. Please try again."
- ⚠️ **Empty**: "Please enter a promo code."

---

## Security Features

### 1. Secret Code Protection
- Secret code is hardcoded in JavaScript: `Abinav_9009`
- Must match exactly (case-sensitive)
- Password field hides the secret code while typing
- Auto-clears after failed attempt

### 2. Validation
- Both fields required
- Minimum 3 characters for new promo code
- Clear error messages for invalid inputs

### 3. Logging
- All promo code changes are logged to browser console
- Format: `[ADMIN] Promo code changed to: [new_code]`

---

## Examples

### Example 1: Change to "WINTER2026"
```
Secret Code: Abinav_9009
New Promo Code: WINTER2026
```
Result: Users can now use "WINTER2026" to unlock Pro features

### Example 2: Change to "FREE100"
```
Secret Code: Abinav_9009
New Promo Code: FREE100
```
Result: Users can now use "FREE100" to unlock Pro features

### Example 3: Invalid Secret Code
```
Secret Code: WrongCode
New Promo Code: NEWCODE
```
Result: ❌ "Invalid secret code. Access denied."

---

## Technical Details

### Storage Location
- **Key**: `active_promo_code`
- **Storage**: Browser localStorage
- **Scope**: Per-browser, per-domain

### Code Structure

```javascript
// Secret code (hardcoded)
const ADMIN_SECRET_CODE = 'Abinav_9009';

// Default promo code
localStorage.setItem('active_promo_code', 'HimanshuFree');

// Verification
if (secretCode === ADMIN_SECRET_CODE) {
    localStorage.setItem('active_promo_code', newPromoCode);
}
```

### Files Modified
1. **templates/index.html** - Added admin UI section
2. **static/js/main.js** - Added admin logic and dynamic promo code system

---

## Troubleshooting

### Promo Code Not Working?
1. Check browser console for the current active code
2. Verify localStorage: `localStorage.getItem('active_promo_code')`
3. Try clearing browser cache and reloading

### Can't Update Promo Code?
1. Verify secret code is exactly: `Abinav_9009` (case-sensitive)
2. Ensure new promo code is at least 3 characters
3. Check browser console for error messages

### Reset to Default
To reset to default promo code:
1. Open browser console (F12)
2. Run: `localStorage.setItem('active_promo_code', 'HimanshuFree')`
3. Reload the page

---

## Best Practices

### 1. Promo Code Naming
- Use memorable codes
- Avoid special characters
- Keep it short (5-15 characters)
- Make it case-sensitive for security

### 2. Security
- Never share the secret code publicly
- Change promo codes regularly
- Monitor usage through logs

### 3. Communication
- Announce new promo codes to users
- Set expiration dates if needed
- Keep track of active codes

---

## FAQ

**Q: Can I have multiple active promo codes?**
A: No, only one promo code is active at a time. Changing it replaces the previous code.

**Q: What happens to users who already used the old code?**
A: They keep their Pro status. The `pro_unlocked` flag in localStorage remains true.

**Q: Can I change the secret code?**
A: Yes, edit `ADMIN_SECRET_CODE` in `static/js/main.js` line 1003.

**Q: Is this secure?**
A: For basic use, yes. For production, consider server-side validation.

**Q: Can users see the secret code in the source code?**
A: Yes, JavaScript is client-side. For better security, implement server-side validation.

---

## Future Enhancements

Potential improvements:
1. Server-side promo code validation
2. Multiple active promo codes
3. Expiration dates for codes
4. Usage tracking and analytics
5. Email notifications on code changes
6. Admin dashboard with statistics

---

## Support

For issues or questions:
- Email: heyhkhimanshu@gmail.com
- Check browser console for debug logs
- Review this documentation

---

## Version History

- **v1.0** (2026-01-07): Initial release
  - Secret code: Abinav_9009
  - Default promo: HimanshuFree
  - Admin panel in Pro modal
