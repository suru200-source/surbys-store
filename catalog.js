(function attachCatalog(root) {
  const products = [
    {id:'pearl-claw',name:'Pearl statement clips',category:'pearls',label:'PEARL DETAILS',image:'Big_Pearl_Claw_3.png',alt:'Statement pearl clips on champagne satin',note:'A little dressed up',price:299},
    {id:'mini-pearl',name:'Mini pearl clips',category:'pearls',label:'PEARL DETAILS',image:'Mini_Pearl_2.png',alt:'Miniature pearl hair clips on satin',note:'Everyday favourite',price:249},
    {id:'flower-clips',name:'Soft bloom clips',category:'clips',label:'CLAW CLIPS',image:'Solid_Claw_Clip_flower.png',alt:'Soft flower shaped claw clips in warm neutral colours',note:'A playful little bloom',price:229},
    {id:'colour-blooms',name:'Colour pop flowers',category:'clips',label:'CLAW CLIPS',image:'Hair_Claw_Multi_flower.png',alt:'Colourful flower shaped hair clips',note:'A little colour goes a long way',price:249},
    {id:'knot-claw',name:'Everyday knot clips',category:'clips',label:'CLAW CLIPS',image:'Hair_Claw_Knot_Reg.png',alt:'Neutral knot shaped claw clips styled on a tray',note:'Easy, lovely, everyday',price:249},
    {id:'heart-claw',name:'A little love clip',category:'clips',label:'CLAW CLIPS',image:'small_heart.png',alt:'Heart shaped claw clips in chocolate, beige and black',note:'Wear your heart in your hair',price:229},
    {id:'gold-clips',name:'Golden little clips',category:'clips',label:'CLAW CLIPS',image:'Gold_Hair_Claw_Clip_Set.png',alt:'Gold coloured decorative mini claw clips',note:'A tiny touch of shine',price:299},
    {id:'satin-scrunchies',name:'Satin scrunchie set',category:'scrunchies',label:'SCRUNCHIES',image:'satin Srunchie.png',alt:'Pastel satin scrunchies in a warm sunlit display',note:'Soft colour, soft feel',price:249},
    {id:'pastel-scrunchies',name:'Pastel satin ties',category:'scrunchies',label:'SCRUNCHIES',image:'Satin Scrunchies Set.png',alt:'Pastel satin scrunchies on a lavender background',note:'A little pastel moment',price:229},
    {id:'gingham-scrunchies',name:'Gingham scrunchies',category:'scrunchies',label:'SCRUNCHIES',image:'Scrunchie ghimgham checkered.png',alt:'Green, black and pink gingham scrunchies',note:'A cheerful classic',price:219},
    {id:'studs-edit',name:'The little studs edit',category:'earrings',label:'EARRINGS',image:'Roslynd Earings in a Dreamy Display 2.png',alt:'A romantic display of gold tone and pearl earrings',note:'Small details, big happiness',price:299},
    {id:'hoops',name:'Hoops & huggies',category:'earrings',label:'EARRINGS',image:'Studs_hoops_huggies.png',alt:'A selection of gold tone hoop and huggie earrings',note:'Your everyday ear edit',price:279}
  ];
  root.SURBY_PRODUCTS = products;
  if (typeof module !== 'undefined' && module.exports) module.exports = products;
})(typeof window !== 'undefined' ? window : globalThis);
