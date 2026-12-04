export function contactForm({ compact = false, endpoint } = {}) {
  return `<form method="post" data-form="contact" aria-label="${compact ? 'Footer inquiry' : 'Contact PPGF'}">
    <div class="form-grid">
      <label><span class="${compact ? '' : 'sr-only'}">${compact ? 'Name' : 'Full Name'} <span aria-hidden="true">*</span></span><input name="name" autocomplete="name" required maxlength="160"${compact ? '' : ' placeholder="Full Name *"'}></label>
      <label><span class="${compact ? '' : 'sr-only'}">${compact ? 'Email' : 'Email Address'} <span aria-hidden="true">*</span></span><input name="email" type="email" autocomplete="email" required maxlength="254"${compact ? '' : ' placeholder="Email Address *"'}></label>
      ${compact ? '' : '<label><span class="sr-only">Mobile Number</span><input name="phone" type="tel" autocomplete="tel" required maxlength="25" placeholder="Mobile Number *"></label><label><span class="sr-only">Subject</span><input name="subject" required maxlength="200" placeholder="Subject *"></label>'}
      <label class="full"><span class="${compact ? '' : 'sr-only'}">${compact ? 'Message' : 'Your Message'} <span aria-hidden="true">*</span></span><textarea name="message" rows="${compact ? 2 : 1}" required maxlength="${endpoint ? 5000 : 1500}"${compact ? '' : ' placeholder="Your Message *"'}></textarea></label>
    </div>
    ${endpoint ? '' : '<p class="form-note">Opens a draft in your email app.</p>'}
    <button class="button" type="submit">${endpoint ? 'Send enquiry' : 'Email enquiry'}</button>
    <p class="form-status" role="status"></p>
  </form>`;
}
