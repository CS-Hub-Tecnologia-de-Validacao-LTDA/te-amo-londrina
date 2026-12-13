export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (url.hostname === 'teamolondrina.com.br' || url.hostname === 'www.teamolondrina.com.br') {
    const path = url.pathname === '/' ? '/' : url.pathname;
    return Response.redirect('https://ncs.org.br/te-amo-londrina' + path + url.search, 301);
  }
  return context.next();
}
