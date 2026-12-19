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
    ...[
      ['stud-1','Pearl & Golden Bloom Studs','stud-1.jpg','Pearl, floral and rose shaped gold tone earrings on a Roslynd card','A little garden of golden details',249],
      ['stud-2','Starry Rose Stud Set','stud-2.jpg','Star, pearl and rose shaped earrings on a Roslynd card','For a soft touch of sparkle',249],
      ['stud-3','Sweet Fruit Stud Collection','stud-3.jpg','Colourful fruit and flower themed earrings on a Roslynd card','Playful colour for every day',249],
      ['stud-4','Classic Gold Stud Mix','stud-4.jpg','Classic round, cross, bow and heart earrings on a Roslynd card','A little something for every mood',249],
      ['stud-5','Pink Bloom & Heart Studs','stud-5.jpg','Pearl, pink flower and heart shaped earrings on a Roslynd card','Pretty details with a hint of pink',249],
      ['stud-6','Daisy & Bow Stud Edit','stud-6.jpg','Daisy, bow and pearl earrings on a Roslynd card','Tiny blooms, lovely shine',249],
      ['hoop-1','Golden Chain Hoop Mix','hoop-1.jpg','Gold tone hoops and chain earrings with colourful studs on a Roslynd card','A little sparkle, a little edge',279],
      ['hoop-2','Triangle & Chain Huggies','hoop-2.jpg','Triangle studs and gold tone chain huggies on a Roslynd card','For days that call for extra shine',279],
      ['hoop-3','Everyday Gold Huggies','hoop-3.jpg','Classic gold tone huggie hoops with pearl and crystal studs on a Roslynd card','Your everyday ear edit',279],
      ['hoop-4','Golden Garden Hoop Set','hoop-4.jpg','Flower studs and gold tone hoops on a Roslynd card','A floral touch with golden hoops',279],
      ['hoop-5','Bow & Bloom Hoop Set','hoop-5.jpg','Flower and bow studs with gold tone hoop earrings on a Roslynd card','A sweet little mix and match set',279],
      ['hoop-6','Starry Colour Pop Hoops','hoop-6.jpg','Star, pearl and colourful studs with gold tone hoops on a Roslynd card','A bright little ear party',279],
      ['necklace-1','Pink Heart Pendant Gift Set','necklace-1.jpg','Pink heart pendant necklace with matching gold tone earrings on a Roslynd card','A little love, all in one set',299],
      ['necklace-2','Golden Flamingo Pendant Set','necklace-2.jpg','Flamingo pendant necklace with coordinating earrings on a Roslynd card','A playful charm for your day',299],
      ['necklace-3','Golden Garden Pendant Set','necklace-3.jpg','Floral pendant necklace with coordinating earrings on a Roslynd card','A tiny garden to wear close',299],
      ['necklace-4','Blush Fan Pendant Set','necklace-4.jpg','Fan shaped pendant necklace with pink flower earrings on a Roslynd card','Soft colour with a golden glow',299],
      ['necklace-5','Midnight Clover Pendant Set','necklace-5.jpg','Black clover pendant necklace with coordinating gold tone earrings on a Roslynd card','A little contrast, a lot of charm',299],
      ['necklace-6','Teddy Bear Pendant Set','necklace-6.jpg','Teddy bear pendant necklace with coordinating earrings on a Roslynd card','A keepsake kind of little set',299],
      ['charm-1','Butterfly Heart Pendant Set','charm-1.jpg','Pink butterfly heart pendant necklace with matching earrings on a Roslynd card','A flutter of blush and gold',299],
      ['charm-2','Busy Bee Pendant Set','charm-2.jpg','Bee pendant necklace with matching gold tone earrings on a Roslynd card','A charming little golden moment',299],
      ['charm-3','Cherry Blossom Pendant Set','charm-3.jpg','Pink blossom pendant necklace with matching colourful earrings on a Roslynd card','A fresh bloom with a playful twist',299],
      ['charm-4','Golden Wreath Pendant Set','charm-4.jpg','Round wreath pendant necklace with matching floral earrings on a Roslynd card','A little keepsake for your collection',299],
      ['charm-5','Moonlit Shell Pendant Set','charm-5.jpg','Crescent shell pendant necklace with matching gold tone earrings on a Roslynd card','A hint of moonlight and shine',299],
      ['charm-6','Cherry Pendant Gift Set','charm-6.jpg','Cherry pendant necklace with matching red and gold tone earrings on a Roslynd card','A sweet pop of cherry red',299],
      ['roslynd-1','Pink Butterfly & Bloom Stud Pack','roslynd-1.jpg','Pearl, bow, flower and pink butterfly earrings on a Roslynd card','A little garden of pink and gold',249],
      ['roslynd-2','Pink Heart & Fan Earring Pack','roslynd-2.jpg','Pink heart studs and fan shaped drop earrings on a Roslynd card','A lovely hint of rosy sparkle',249],
      ['roslynd-3','Golden Blossom Mix Earring Pack','roslynd-3.jpg','Gold flower, black flower and butterfly earrings on a Roslynd card','A bright mix of playful details',249],
      ['roslynd-4','Pink Butterfly Stud Collection','roslynd-4.jpg','Pink butterfly earrings with floral and gold tone studs on a Roslynd card','A sweet pop of pink',249],
      ['roslynd-5','Star & Garden Drop Earring Pack','roslynd-5.jpg','Star and pink heart studs with green drop earrings on a Roslynd card','A little colour with golden shine',249],
      ['roslynd-6','Gold & Midnight Heart Earring Pack','roslynd-6.jpg','Gold heart studs and black heart drop earrings on a Roslynd card','A little shine after dark',249]
    ].map(([id,name,image,alt,note,price]) => ({id,name,category:'earrings',label:'EARRINGS',image:`earring-products/${image}`,alt,note,price,imageMode:'contain'}))
  ];
  root.SURBY_PRODUCTS = products;
  if (typeof module !== 'undefined' && module.exports) module.exports = products;
})(typeof window !== 'undefined' ? window : globalThis);
