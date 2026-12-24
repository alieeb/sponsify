/* WebMCP tools for browser agents. Isolated: nothing else on the site depends on this file.
   prepare_enquiry fills the form and stops. A person always presses Send. */
const mc = document.modelContext || navigator.modelContext;
const register = () => {
  const ar = document.documentElement.lang === 'ar';
  const text = (o) => ({ content: [{ type: 'text', text: typeof o === 'string' ? o : JSON.stringify(o) }] });
  const data = () => fetch('/services.json').then((r) => r.json());
  const F = { name: 'q-name', company: 'q-company', email: 'q-email', phone: 'q-phone', service: 'q-service', budget: 'q-budget', message: 'q-text' };
  const S = (description) => ({ type: 'string', description });
  const tools = [
    { name: 'get_services', description: 'List the marketing services Sponsify offers in Qatar, with a description and page link for each.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true },
      execute: async () => text((await data()).services) },
    { name: 'get_contact_options', description: 'Get the WhatsApp, phone, email and booking link for Sponsify.', inputSchema: { type: 'object', properties: {} }, annotations: { readOnlyHint: true },
      execute: async () => text((await data()).contact) },
    { name: 'prepare_enquiry', description: 'Fill the enquiry form on this page and scroll to it. It never sends anything: the person reviews the form and presses Send.',
      inputSchema: { type: 'object', properties: { name: S('Full name'), company: S('Company name'), email: S('Email address'), phone: S('Phone with country code, for example +974'), service: S('A service id from get_services, or not-sure'), budget: S('Monthly ad budget, optional'), message: S('What the person needs') } },
      execute: async (input) => {
        const form = document.getElementById('enquiry');
        if (!form) return text('There is no form on this page. Open ' + location.origin + (ar ? '/ar' : '') + '/contact/ and call prepare_enquiry again.');
        const filled = [], skipped = [];
        for (const [k, id] of Object.entries(F)) {
          const v = input && input[k], el = document.getElementById(id);
          if (!v || !el) continue;
          if (el.tagName === 'SELECT' && ![...el.options].some((o) => o.value === v)) { skipped.push(k); continue; }
          el.value = String(v).slice(0, 2000);
          el.dispatchEvent(new Event('input', { bubbles: true }));
          filled.push(k);
        }
        form.scrollIntoView({ block: 'center' });
        return text({ status: 'filled, not sent', filled, skipped, next: 'Ask the person to review the form and press Send.' });
      } },
  ];
  for (const t of tools) { try { mc.registerTool(t); } catch (e) { /* unsupported version: the page works without it */ } }
};
if (mc && mc.registerTool) (window.requestIdleCallback || setTimeout)(register);
