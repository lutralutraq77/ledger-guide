const go=require('./lib');const OUT=process.env.OUT||'shots';const fs=require('fs');
const only=process.argv[2];
const R={};
async function shot(name,opts,setup,marks){
 if(only&&!only.split(',').includes(name))return;
 const {b,p}=await go({dpr:2,...opts}),W=1280,H=opts.h||800;
 try{
 const ctx=await setup(p);await p.hideDemo();await p.mouse.move(W-1,1);await p.waitForTimeout(500);
 const out=[];
 for(const [i,[fn,text]] of marks.entries()){
   let bb=null;try{const l=fn(p,ctx);bb=await l.first().boundingBox({timeout:3000});}catch(e){}
   if(!bb){console.log('MISS',name,i,text);continue}
   const c=v=>Math.max(0,Math.min(100,v));
   out.push({x:c(bb.x/W*100),y:c(bb.y/H*100),w:c(bb.width/W*100),h:c(Math.min(bb.height,H-bb.y)/H*100),text});
 }
 await p.screenshot({path:`${OUT}/${name}.png`});
 R[name]={h:H,marks:out};
 }catch(e){console.log('ERR',name,e.message.slice(0,200))}
 await b.close();
}
const nav=async(p,t)=>{await p.locator('button.nv',{hasText:t}).first().click();await p.waitForTimeout(900)};
const ai=async(p,t)=>{await nav(p,'AI Entry');await p.waitForTimeout(800);const f=p.frames()[1];if(t){await f.getByText(t).first().click();await p.waitForTimeout(900)}return f};
const settings=async(p,page)=>{await p.keyboard.press('Control+,');await p.waitForTimeout(600);await p.keyboard.type('123');await p.keyboard.press('Enter');await p.waitForTimeout(600);await p.click(`.modal [data-stab="${page}"]`);await p.waitForTimeout(800)};
(async()=>{
fs.mkdirSync(OUT,{recursive:true});

const M=p=>p.locator('.modal').last();
await shot('dashboard',{h:1536},async p=>{},[
 [p=>p.locator('.nv',{hasText:'Dashboard'}),'Main tabs. A number shows work waiting there.'],
 [p=>p.getByPlaceholder(/Search books/),'Search everything, or scan a barcode.'],
 [p=>p.locator('button.vi',{hasText:'Synced'}),'Last order sync and last backup. Click for more.'],
 [p=>p.getByText('Orders (7d)'),'Orders to send this week. Shop sales show as “+N sold in shop”.'],
 [p=>p.locator('.r2att-h'),'What needs a person, each with a button to deal with it.'],
 [p=>p.getByText('To ship (',{exact:false}),'Orders to send. Tick one once it is packed.'],
 [p=>p.getByRole('button',{name:'Cancelled',exact:true}),'Cancelled orders, and what to do about the book.'],
 [p=>p.getByRole('button',{name:/Add or import orders/}),'Add an order by hand, or import an order file.'],
 [p=>p.getByText('Waiting for payment').first(),'Not ready to send yet, and why.']]);
await shot('inventory',{},async p=>{await nav(p,'Inventory')},[
 [p=>p.locator('[data-inv=list]'),'Record shows one book; Table shows the list.'],
 [p=>p.locator('button',{hasText:/^Available/}).first(),'Filter by status.'],
 [p=>p.locator('button[aria-label="Show stock from"]'),'Show only one AI Entry batch.'],
 [p=>p.getByRole('button',{name:/Bulk edit/}),'Change many books at once, with a preview and Undo.'],
 [p=>p.getByText('Condition & features').first(),'The record’s tabs. Versions shows every change.'],
 [p=>p.getByRole('button',{name:/^More/}),'More actions: images, lists, catalogues, duplicate, delete.']]);
await shot('addimages',{},async p=>{await nav(p,'Inventory');await p.getByRole('button',{name:/^More/}).first().click();await p.waitForTimeout(300);await p.locator('.menu button',{hasText:'Add images'}).first().click();await p.waitForTimeout(700)},[
 [p=>M(p).getByText('Drop photos here',{exact:false}),'Drop photos here, or browse for files.'],
 [p=>M(p).getByText('Or add from'),'Add from a phone, a scanner, a scanned file or a web address.'],
 [p=>M(p).getByText('Already on this record'),'Photos the book already has.'],
 [p=>M(p).getByRole('button',{name:'Add images'}),'Save the new photos to the record.']]);
await shot('marksold',{},async p=>{await nav(p,'Inventory');await p.getByRole('button',{name:/Mark sold/}).first().click();await p.waitForTimeout(700)},[
 [p=>M(p).getByText('Source').first(),'Where the sale came from. Sold in shop is first.'],
 [p=>M(p).getByText('Price').first(),'Leave empty if the till took the money.'],
 [p=>M(p).getByText('Delivery').first(),'Handed over, or To post if it needs sending.'],
 [p=>M(p).getByRole('button',{name:'Mark sold'}),'Save. Every live listing is withdrawn at once.']]);
await shot('listings',{h:1506},async p=>{await nav(p,'Listings')},[
 [p=>p.getByText('All channels').first(),'Show one marketplace.'],
 [p=>p.getByRole('button',{name:/Review queue/}),'Uploads waiting for you, while live sending is off.'],
 [p=>p.getByRole('button',{name:/Prepare uploads/}),'Build the uploads for the books you choose.'],
 [p=>p.locator('[data-lst=Draft]'),'Drafts from AI Entry. They wait until you queue them.'],
 [p=>p.getByText('Failed').first(),'Counts by status. Click one to filter.'],
 [p=>p.locator('.cat-gap').first(),'A category that needs fixing, shown once for all its books.'],
 [p=>p.getByRole('button',{name:'Choose…'}).first(),'An Amazon row that waits for you says what it needs.'],
 [p=>p.getByRole('button',{name:'Retry'}).first(),'A failed upload says why. Fix, Retry or Skip it.'],
 [p=>p.getByText('Upload history').first(),'Every upload and feed file, with results.']]);
await shot('contacts',{},async p=>{await nav(p,'Contacts')},[
 [p=>p.getByText('Customers').first(),'Customers, Trade and Suppliers.'],
 [p=>p.getByRole('button',{name:/New contact/}),'Add a contact.']]);
await shot('catalogs',{},async p=>{await nav(p,'Catalogues')},[
 [p=>p.getByRole('button',{name:/New catalog/}),'Start a catalogue.'],
 [p=>p.getByText('Winter List 2026',{exact:false}).first(),'Open a catalogue to edit its intro and entries.'],
 [p=>p.getByRole('button',{name:/Export/}).first(),'Preview, see its history, or export it.'],
 [p=>p.getByText('History').first(),'Every change and export, with Download again.']]);
await shot('requests',{},async p=>{await nav(p,'Requests')},[
 [p=>p.getByRole('button',{name:/Add request/}),'Record what a customer is looking for.'],
 [p=>p.getByText('2 matches').first(),'Stock that matches shows here.'],
 [p=>p.getByText('✓ Fulfilled').first(),'Mark it done, with the book that filled it.'],
 [p=>p.getByRole('button',{name:/New book list/}),'Make a list of stock, by search or by hand.'],
 [p=>p.getByText('Closed').first(),'Closed lists keep what they held.']]);
await shot('pricecheck',{h:1000},async p=>{await nav(p,'Inventory');await p.locator('.detail-tab',{hasText:'Prices'}).click();await p.waitForTimeout(1500)},[
 [p=>p.locator('.detail-tab',{hasText:'Prices'}),'Open a book, then its Prices tab.'],
 [p=>p.locator('#pcEdit'),'Your price. Press the pencil to change it.'],
 [p=>p.getByText('Same condition only'),'Compare only with copies in the same condition.'],
 [p=>p.locator('.pc-g>div').first(),'The middle price of the copies for sale, with postage.'],
 [p=>p.locator('.ps'),'Each dot is a copy for sale. The tall line is yours.'],
 [p=>p.getByRole('button',{name:'See all'}),'Every copy for sale, cheapest first.']]);
await shot('amazonpage',{},async p=>{await nav(p,'Listings');await p.getByRole('button',{name:'Choose…'}).first().click();await p.waitForTimeout(700)},[
 [p=>M(p).locator('.as-book'),'Your book.'],
 [p=>M(p).locator('[role=radio]').first(),'The best match comes first.'],
 [p=>M(p).getByText('Different edition').first(),'Anything that differs from your book is in red.'],
 [p=>M(p).getByText('Enter an ASIN or link instead…'),'Type an ASIN, or paste the page’s link.'],
 [p=>M(p).getByRole('button',{name:'Keep off Amazon'}),'Leave the book off Amazon. Other channels carry on.']]);
await shot('settings',{},async p=>{await settings(p,'General')},[
 [p=>M(p).locator('nav.stabs'),'Pages, in five groups.'],
 [p=>M(p).getByText('Show the date and top tiles'),'Each setting, with a short note.'],
 [p=>M(p).getByText(/No changes|Unsaved/).first(),'Changes wait here until you press Save.'],
 [p=>M(p).getByRole('button',{name:'Save'}),'Save applies every change at once.']]);
await shot('fairs',{h:900},async p=>{await settings(p,'Database');await M(p).locator('[data-r2a=tripoff]').first().evaluate(e=>{let s=e.parentElement;while(s.scrollHeight<=s.clientHeight+2||getComputedStyle(s).overflowY=='visible')s=s.parentElement;s.scrollTop=s.scrollHeight})},[
 [p=>M(p).locator('[data-r2a=trip]'),'Before you go: make a copy of the books you’re taking.'],
 [p=>M(p).locator('[data-r2a=tripback]').first(),'When you’re back: bring in the sales and changes.'],
 [p=>M(p).locator('[data-r2a=tripoff]').first(),'Only if the copy will never come back.']]);
await shot('categories',{h:900},async p=>{await settings(p,'Categories & grades');await M(p).locator('#newCat2').evaluate(e=>{let s=e.parentElement;while(s.scrollHeight<=s.clientHeight+2||getComputedStyle(s).overflowY=='visible')s=s.parentElement;s.scrollTop+=e.getBoundingClientRect().top-s.getBoundingClientRect().top-16})},[
 [p=>M(p).getByRole('button',{name:'New category…'}),'Add a category of your own.'],
 [p=>M(p).locator('.fr',{has:p.locator('[data-catedit]')}),'A category you added, with the buttons to change it.'],
 [p=>M(p).locator('[data-vat]').nth(1),'The VAT code for books in this category.'],
 [p=>M(p).locator('[data-vatok]').nth(1).locator('xpath=..'),'Tick this once the accountant has confirmed the code.'],
 [p=>M(p).locator('[data-caton]').nth(1),'Turn off a category you don’t stock.']]);
await shot('locking',{},async p=>{await settings(p,'Locking')},[
 [p=>M(p).getByText('Lock the app after'),'Lock the whole app after idle time.'],
 [p=>M(p).getByText('Lock as soon as Settings closes'),'Lock Settings when it closes, or after a time.'],
 [p=>M(p).getByText(/Lock as soon as you leave/),'The same for Prompts & instructions.']]);
await shot('batches',{h:1484},async p=>{await ai(p)},[
 [(p)=>p.frames()[1].getByText('Drop photos to start a batch'),'Drop photos here, or choose photos or a folder.'],
 [(p)=>p.frames()[1].getByText('New batch…'),'Start a batch and choose its settings.'],
 [(p)=>p.frames()[1].getByText('Waiting for you'),'Work waiting at each human check.'],
 [(p)=>p.frames()[1].locator('#queued .lab'),'Photos from a phone or the watched folder wait here.'],
 [(p)=>p.frames()[1].getByText('Ready to verify').first(),'Each batch with its stage and progress.'],
 [(p)=>p.frames()[1].getByText('Print labels…').first().locator('xpath=..'),'Retry or approve a batch, print its labels, or export its books.'],
 [(p)=>p.frames()[1].getByText('Browse by category'),'Browse approved stock by category.']]);
await shot('verify',{},async p=>{await ai(p,'Verify groups')},[
 [(p)=>p.frames()[1].getByText('2 to verify'),'Groups waiting for you. Each should be one book.'],
 [(p)=>p.frames()[1].getByText('photo 1 of 5',{exact:false}),'Flip through the photos with ← →.'],
 [(p)=>p.frames()[1].getByText('Notes for the listing writer'),'Notes here go to the listing writer.'],
 [(p)=>p.frames()[1].getByText('Photos & grouping'),'Split or merge groups; fix photo order.'],
 [(p)=>p.frames()[1].getByText('Verify ✓'),'Verify sends the group on for writing.']]);
await shot('review',{},async p=>{const f=await ai(p,'Review listings');await f.getByText('Atlas of the Norfolk Broads').first().click();await p.waitForTimeout(3200)},[
 [(p)=>p.frames()[1].getByText('Pending',{exact:true}).first(),'Pending, Flagged, Recent and Failed.'],
 [(p)=>p.frames()[1].getByText('Bibliographic record'),'The drafted listing: check every field.'],
 [(p)=>p.frames()[1].getByText('ASIN',{exact:true}).first().locator('xpath=..'),'The book’s Amazon page, found from its ISBN.'],
 [(p)=>p.frames()[1].getByRole('button',{name:/Edit/}).first(),'Edit fixes the draft.'],
 [(p)=>p.frames()[1].getByRole('button',{name:/^R\s*Approve/}).first(),'Approve puts the book into Inventory.']]);
await shot('prompts',{},async p=>{const f=await ai(p,'Prompts');await f.locator('#pwIn').fill('123');await f.locator('#pwGo').click();await p.waitForTimeout(900)},[
 [(p)=>p.frames()[1].getByText('Master instructions').first(),'Master instructions, then one prompt per category.'],
 [(p)=>p.frames()[1].getByText('What the AI sees'),'See the full text the AI gets.'],
 [(p)=>p.frames()[1].getByRole('button',{name:/Import/}).first(),'Import, export or reset prompts.'],
 [(p)=>p.frames()[1].getByRole('button',{name:'Save'}).first(),'Save your changes.']]);
await shot('costs',{},async p=>{await ai(p,'Costs')},[
 [(p)=>p.frames()[1].getByText('Edit Budget…'),'Set the monthly budget.'],
 [(p)=>p.frames()[1].getByText('Spend by Stage'),'Spend for each stage this month.'],
 [(p)=>p.frames()[1].getByText('Credit Left'),'Copy each balance from the provider to track credit left.']]);
await shot('aisetup',{},async p=>{await settings(p,'AI providers')},[
 [(p)=>p.frames().find(f=>f.url().startsWith('blob')||f!==p.mainFrame()&&true) && p.frameLocator('.modal iframe:visible').getByText('Anthropic').first(),'Claude: sign in with a subscription, or use an API key.'],
 [(p)=>p.frameLocator('.modal iframe:visible').getByText('ChatGPT subscription').first(),'ChatGPT: sign in with the Codex CLI.'],
 [(p)=>p.frameLocator('.modal iframe:visible').getByText('Add connection').first(),'Any OpenAI-compatible service, or a model on this computer.']
]);
fs.writeFileSync(OUT+'/marks.json',JSON.stringify(R,null,1));
})();
