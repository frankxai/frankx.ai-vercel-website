/**
 * Hidden spam-check field shared by the contact, signup and application forms.
 *
 * The APIs still read it as `website`. In the page it is named `leave_blank`,
 * because autofill and browsing agents fill a field called "website" for real
 * visitors.
 */
export const SPAM_CHECK_FIELD = 'leave_blank'
export const SPAM_CHECK_LABEL = 'Leave this field empty'
export const SPAM_CHECK_CODE = 'spam_check'
export const SPAM_CHECK_MESSAGE =
  'Your message was not sent because a hidden spam-check field was filled in. Please press send again, or email frank@frankx.ai.'
export const SIGNUP_SPAM_CHECK_MESSAGE =
  'You were not subscribed because a hidden spam-check field was filled in. Please try again.'
export const FORM_SPAM_CHECK_MESSAGE =
  'Your form was not sent because a hidden spam-check field was filled in. Please try again, or email frank@frankx.ai.'

/** Empties the hidden field after a spam-check refusal, so sending again works. */
export function clearSpamCheck(form: HTMLFormElement, code: unknown) {
  if (code !== SPAM_CHECK_CODE) return
  const field = form.elements.namedItem(SPAM_CHECK_FIELD)
  if (field && 'value' in field) field.value = ''
}
