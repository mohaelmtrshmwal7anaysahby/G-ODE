// ===== EDIT THIS FILE: all store copy lives here (current texts are TEMPORARY, for testing) =====
export const SITE={
  // the brand name: the largest type on every page (header, footer, page titles) and the word drawn in the opening (IntroMark)
  brand:"GÉODE",
  title:"GÉODE — Class 196 · Kasr Al Ainy",
  // email · instagram handle (no @) · whatsapp number with country code, e.g. 201012345678 (enables the WhatsApp button after checkout)
  contact:{email:"hello@example.com",instagram:"",whatsapp:""},

  // ===== v13: PICKUP + ORDER DEADLINE (⚠ SEND ME the real date, place and deadline; empty = the site says "announced by message") =====
  pickup:{date:"",place:""}, // e.g. date:"Week of 14 December", place:"Main gate, Kasr Al Ainy"
  deadline:"", // e.g. "Friday 5 December" (shown on the collection page and product pages; empty = hidden)
  // fit line shown under the description of every product that has no fit line of its own in /admin (⚠ SEND ME the model's height and the size he wears)
  fitDefault:"Relaxed, oversized fit. Size down for a closer fit.",
  // "who made this": shown on the collection page (⚠ SEND ME the names and one photo of the team; img = [image number, focus] from src/assets)
  makers:{eyebrow:"Made by Class 196",title:"Drawn by us, for us.",text:"Designed by [names], Class 196, for the people who shared these years. Every piece is printed in one batch and handed over on campus.",img:[3,"50% 40%"]},
  // the class roll: buyers can tick a box at checkout to add their first name to the credits on the home page (only after their payment is confirmed)
  roll:{optin:"Add my first name to the Class 196 credits on the home page (optional)",label:"With"}, // label above the first names (the credits already say "Starring: Class 196")
  // short answers shown on every product page, under Materials & care
  faq:[
    ["How do I pay?","By InstaPay only. At checkout you see the amount and our InstaPay address. Send the transfer with your phone number as the reason, then upload a screenshot of the receipt: that places your order."],
    ["What if the size doesn't fit?","Message us soon after pickup and we arrange an exchange if your size is still available."],
    ["What if I miss the pickup day?","Message us and we agree on another time on campus."],
    ["Can a friend collect for me?","Yes. They give your order number and your name at pickup."],
  ],

  loaderMark:"", // optional text inside the gold seal on the loading screen (empty = just the seal, nothing written)

  // ===== HOME PAGE =====
  opening:{
    eyebrow:"Kasr Al Ainy · Graduation",
    slides:[[4,"50% 34%"],[2,"50% 52%"],[3,"50% 40%"],[1,"50% 50%"]], // [image number, focus] from src/assets
    // opening film: a short silent clip (5–12 s, under ~3 MB, H.264 .mp4) in frontend/public and write its path, e.g. "/opening.mp4".
    // Empty = the photos above play as a slow camera move instead. It is skipped on data-saver / slow connections and for reduced motion.
    video:"/opening.mp4", poster:"/opening-poster.jpg", // computers: 16:9, made from your 4 photos (14.6 s), no text in the film
    videoPhone:"/opening-phone.mp4", posterPhone:"/opening-phone-poster.jpg", // phones: the same film framed upright (9:16, light). Empty = phones get the photos with the slow camera move.
  },
  // the home page opening, told like a film's title card (the film/photos come from `opening` above)
  // the film plays clean (no title over it); tag = small top-left label, sub = the line at the bottom of the film
  cinema:{tag:"Now showing · Kasr Al Ainy",film:"The opening film",sub:"Four years. One tower.",title:["Four years,","one tower."]},
  // end credits at the bottom of the home page: [label, value]
  credits:[["Starring","Class 196"],["Filmed at","Kasr Al Ainy, Cairo"],["Fabric","400 gsm brushed fleece"],["Produced","In one batch, to order"],["Payment","InstaPay"],["Premiere","Collected on campus"]],
  // v14 ink plates: engraved versions of the photos (frontend/public/plates). Send me the team photo and I engrave it the same way for `class`.
  plates:{tower:{src:"/plates/tower.jpg",caption:"The clock tower, Kasr Al Ainy"},campus:{src:"/plates/campus.jpg",caption:"The faculty, from the courtyard"},class:{src:"/plates/class.jpg",caption:"Class 196, wearing it"}},
  // v14: the ink chapter on the home page, beside Plate I (the tower). Words in *stars* are set in gold italic.
  chapter:{eyebrow:"Chapter I · The tower",title:["The years","under *one*","*clock.*"],text:"Every morning lecture, every late night before an exam, the same tower kept the time. Now it goes with you."},
  // the quote near the end of the home page (v14: no longer shown; the ink chapter took its place): [image number, focus]
  quote:{text:"We dress the years you’ll talk about for the rest of your life.",img:[2,"50% 45%"]},
  // the statement under the opening (home page)
  statement:{text:"Graduation hoodies for the Seniors and Semi-seniors of Kasr Al Ainy. Printed with the clock tower we all walked past, made in one batch, built heavy enough to outlast the degree.",sign:"Kasr Al Ainy · Class 196"},
  // the slow moving band of words between sections
  marquee:[], // v13: empty (the same words are already in the credits)
  // the closing block at the end of the home page (replaces the old waitlist)
  closing:{title:"Welcome to Class 196.",text:"One run, made to order for the Seniors and Semi-seniors. When a size is gone, it is gone."},
  craft:{eyebrow:"The craft",title:"Built heavy. Made to outlast the degree.",
    points:[["400 gsm","Brushed fleece, 80% cotton and 20% polyester, heavy enough to keep its shape."],["Made to order","Produced in one batch. No overstock, no endless restocks."],["Designed on campus","Drawn by students, for the people who shared these years."]],
    image:[1,"45% 80%",1.35]}, // [image number, crop focus, zoom]: a close-up of the print

  // ===== THE COLLECTION (the shop page, /collection) =====
  drops:[{
    slug:"kasr-al-ainy", campus:"Kasr Al Ainy", // slug: internal, keep as is
    audience:"For the Seniors and Semi-seniors, Class 196",
    teaser:"Heavyweight hoodies printed with the clock tower we all walked past. Collected on campus.",
    image:[4,"55% 30%"],
    question:{label:"Year",options:["Senior","Semi-senior"]}, // the one question checkout asks (must match backend/src/drops.js)
    filters:["Seniors","Semi-seniors"], // product tags shown as filters on the shop page
    // scroll story on the shop page: the hero stays pinned while these chapters change (the first one uses `hero` below)
    story:[
      {img:[2,"50% 55%"],eyebrow:"Chapter 02 · The tower",title:"The clock tower, on your back.",text:"Printed across the back: the tower we all walked past, every morning, for years."},
      {img:[3,"50% 40%"],eyebrow:"Chapter 03 · The fit",title:"Heavyweight. Relaxed. Built to last.",text:"400 gsm brushed fleece in an oversized cut, heavy enough to hold its shape for years."},
      {img:[1,"50% 50%"],eyebrow:"Chapter 04 · Pickup",title:"Collected on campus.",text:"Order online, send the InstaPay transfer, and we message you the date and place."},
    ],
    welcome:"Welcome to Class 196.", // headline of the order confirmation
    badge:{top:"Class",year:"196",place:"Kasr Al Ainy",city:"Cairo"}, // the seal on every piece
    hero:{eyebrow:"Kasr Al Ainy · Class 196",title:"Worn by Class 196",text:"A limited run of heavyweight hoodies, printed with the clock tower we all walked past. Order online, collect on campus."},
    strip:[], // v13: replaced by the order facts row (deadline · pickup · InstaPay), built from pickup/deadline above
    collectionTitle:"The pieces",
    about:{eyebrow:"Our story",title:"Four years, one tower.",text:"Every hoodie carries the clock tower that marked our mornings. We made it to be worn long after graduation — heavyweight, relaxed, and a little sentimental."},
    worn:{title:"Worn on campus",items:[[4,"Class 196","50% 30%"],[1,"Faculty steps","50% 55%"],[2,"Golden hour","50% 60%"],[3,"The clock tower","50% 40%"]]}, // [image number, caption, focus]
  }],
  // ===== LOOKBOOK (/lookbook): the pieces told as a story, big photos, not a catalog =====
  lookbook:{eyebrow:"Lookbook · Class 196",title:"Four years, one tower.",
    chapters:[
      {img:[4,"50% 30%"],no:"I",title:"The last morning walk",text:"The tower on the back, the faculty in front. The piece made for the walk you've done a thousand times.",product:1},
      {img:[1,"50% 55%"],no:"II",title:"Collar up, head down",text:"Heavy enough to hold its shape through finals and the long nights before them.",product:2},
      {img:[2,"50% 60%"],no:"III",title:"Golden hour",text:"Oat fleece that takes the late light. Wear it now, keep it for the reunion.",product:1},
      {img:[3,"50% 40%"],no:"IV",title:"Class 196",text:"For the Seniors and the Semi-seniors. One run, one batch, one class.",product:3},
    ]},
  // optional name on the hoodie: buyers type it on the product page, see a preview, and it is sent with the order note ("Name print: …").
  // Set on:false if your print shop cannot personalise.
  personalise:{on:true,label:"Add a name (optional)",hint:"Up to 14 letters. This is a preview: we confirm the print with you by message."},
  colorName:"Oat", // colour label shown on every product page
  checkoutNote:"Next: the InstaPay details. Your order is placed when you upload the receipt.",
  next:["We received your receipt.","We check the transfer and confirm your order by message.","Pickup on campus"], // the last step adds the pickup date when it is set
  // InstaPay is the only payment method: customers send the money to YOUR InstaPay address and upload the receipt; you confirm it in /admin.
  instapay:{
    address:"yourname@instapay", // your InstaPay address
    name:"Account holder name",  // the name that appears when the customer sends to the address
    qr:"",   // optional: your official QR image from the InstaPay app, saved in frontend/public, e.g. "/instapay-qr.png"
    link:"", // optional: your InstaPay payment link (adds an "Open InstaPay" button)
  },
  perks:["Free campus pickup","Numbered, limited run","Size exchange after pickup"],
  tabs:[["Description","Heavyweight oat fleece with the faculty clock tower and lettering printed across the back. Relaxed, oversized fit."],["Materials & care","80% cotton, 20% polyester, 400 gsm brushed fleece. Wash cold inside out, do not tumble dry, do not iron the print."],["Pickup & delivery","Collect on campus on the announced date. You will receive a message with the exact time and place."]],
  sizeGuide:{note:"Measurements in cm, laid flat. The fit is relaxed — size down for a closer fit.",cols:["Size","Chest","Length","Sleeve"],rows:[["S","58","68","60"],["M","61","70","61"],["L","64","72","62"],["XL","67","74","63"]]},
  // Review these with the owner / a lawyer before launch.
  policies:[
    {title:"Pickup & payment",body:["Orders are paid by InstaPay transfer to the address shown at checkout, before the order is placed. Once your payment is confirmed, we message you on the number you gave with the pickup date and place.","Your order is placed only when you upload the receipt of your InstaPay transfer. If we cannot match a receipt to a transfer, we ask you to upload it again; if no valid receipt arrives within 24 hours, the order is released. If a size sells out while you are paying, the order is not placed and we refund your transfer in full."]},
    {title:"Exchanges",body:["If your size does not fit, contact us as soon as possible after pickup and we will do our best to arrange an exchange, subject to availability."]},
    {title:"Privacy",body:["When you order we collect your name, phone number, year and an optional note. We use them only to prepare and hand over your order and to contact you about it. If you pay by InstaPay, we also keep the receipt screenshot you upload, only to check your payment.","This information is stored encrypted, is never sold or shared for advertising, and is only seen by the people who run this store. To have your data deleted, contact us."]}
  ]
};
