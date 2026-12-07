# Trailmate Outfitters (practice site)
1. Create a GTM container and copy its ID (GTM-ABC1234).
2. Put it in js/config.js, or open the site with ?gtm=GTM-ABC1234 on the address.
3. Serve the folder (for example `py -m http.server 8080`) or upload it to a static host, then open index.html.
4. Click the yellow **dataLayer log** button (bottom right). It should say your container loaded.
The full practice guide is in this folder: GTM-GA4-Practice-Guide.docx.

Notes: filtering the shop pushes filter_select and then view_item_list again for the new list. The cart and last order live in localStorage for the site address.
