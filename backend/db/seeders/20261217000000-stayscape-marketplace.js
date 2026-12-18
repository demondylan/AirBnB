'use strict';
// StayScape fictional portfolio fixtures. No real properties, guests or transactions.
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const FILE = '20261217000000-stayscape-marketplace.js';
const cities = [
 ['Traverse City','Michigan',44.7631,-85.6206,'Pinewood','forest',229],
 ['Charlevoix','Michigan',45.3181,-85.2584,'Sunset Shore','lake',265],
 ['Detroit','Michigan',42.3314,-83.0458,'Motor City','urban',149],
 ['Chicago','Illinois',41.8781,-87.6298,'Skyline','urban',199],
 ['Milwaukee','Wisconsin',43.0389,-87.9065,'Harborlight','lake',159],
 ['Madison','Wisconsin',43.0731,-89.4012,'Lakeside','lake',169],
 ['Miami','Florida',25.7617,-80.1918,'Palm Cove','coast',289],
 ['Key West','Florida',24.5551,-81.7800,'Coral Garden','coast',319],
 ['St. Augustine','Florida',29.9012,-81.3124,'Seabreeze','coast',209],
 ['Savannah','Georgia',32.0809,-81.0912,'Magnolia','urban',189],
 ['Charleston','South Carolina',32.7765,-79.9311,'Lowcountry','coast',239],
 ['Asheville','North Carolina',35.5951,-82.5515,'Blue Ridge','forest',219],
 ['Gatlinburg','Tennessee',35.7143,-83.5102,'Smoky Ridge','forest',239],
 ['Nashville','Tennessee',36.1627,-86.7816,'Music Row','urban',189],
 ['Austin','Texas',30.2672,-97.7431,'Cedar House','urban',179],
 ['Fredericksburg','Texas',30.2752,-98.8719,'Hill Country','desert',199],
 ['Santa Fe','New Mexico',35.6870,-105.9378,'Adobe Sky','desert',225],
 ['Sedona','Arizona',34.8697,-111.7610,'Red Rock','desert',259],
 ['Scottsdale','Arizona',33.4942,-111.9261,'Desert Bloom','desert',249],
 ['Aspen','Colorado',39.1911,-106.8175,'Alpine','mountain',419],
 ['Breckenridge','Colorado',39.4817,-106.0384,'Snowline','mountain',299],
 ['Park City','Utah',40.6461,-111.4980,'Summit','mountain',319],
 ['Joshua Tree','California',34.1347,-116.3131,'Starlight','desert',239],
 ['San Diego','California',32.7157,-117.1611,'Pacific Breeze','coast',259],
 ['Santa Barbara','California',34.4208,-119.6982,'Riviera','coast',319],
 ['South Lake Tahoe','California',38.9399,-119.9772,'Evergreen','mountain',289],
 ['Bend','Oregon',44.0582,-121.3153,'Cascade','forest',209],
 ['Portland','Oregon',45.5152,-122.6784,'Rose City','urban',159],
 ['Seattle','Washington',47.6062,-122.3321,'Rainier','urban',219],
 ['Leavenworth','Washington',47.5962,-120.6615,'Silver Peak','mountain',249]
];
const names = [
 ['Emma','Sullivan'],['Noah','Bennett'],['Olivia','Carter'],['Liam','Morgan'],['Amelia','Brooks'],['Mason','Reed'],['Sophia','Hayes'],['Lucas','Parker'],['Isabella','Foster'],['Ethan','Murphy'],['Charlotte','Ellis'],['James','Harper'],['Avery','Coleman'],['Henry','Mitchell'],['Grace','Rivera'],['Elijah','Hughes'],['Harper','Bailey'],['Oliver','Reynolds'],['Natalie','Cooper'],['Caleb','Stewart'],['Chloe','Ward'],['Isaac','Harrison'],['Maya','Phillips'],['Julian','Bishop'],['Violet','Simmons'],['Owen','Walters'],['Layla','Reeves'],['Miles','Fletcher'],['Audrey','Lawson'],['Nolan','Wright'],['Hannah','Wells'],['Elliot','Stone'],['Leah','Anderson'],['Samuel','Grant']
];
// Shared stock photography: illustrative, not photos of the fictional properties.
// These remote URLs can be replaced with your own licensed/local images later.
const imageIds = {
 forest:['1449158743715-0a90ebb6d2d8','1510798831971-661eb04b3739','1470770841072-f978cf4d019e','1473448912268-2022ce9509d8'],
 lake:['1470770841072-f978cf4d019e','1449158743715-0a90ebb6d2d8','1473116763249-2faaef81ccda','1510798831971-661eb04b3739'],
 urban:['1600607687939-ce8a6c25118c','1600210492486-724fe5c67fb0','1600566753086-00f18fb6b3ea','1600607687920-4e2a09cf159d'],
 coast:['1600596542815-ffad4c1539a9','1613490493576-7fde63acd811','1600607687939-ce8a6c25118c','1564013799919-ab600027ffc6'],
 desert:['1600596542815-ffad4c1539a9','1600566753086-00f18fb6b3ea','1613490493576-7fde63acd811','1600210492486-724fe5c67fb0'],
 mountain:['1510798831971-661eb04b3739','1449158743715-0a90ebb6d2d8','1470770841072-f978cf4d019e','1519681393784-d120267933ba']
};
const interior = ['1600607687939-ce8a6c25118c','1600210492486-724fe5c67fb0','1600566753086-00f18fb6b3ea','1616486338812-3dadae4b4ace','1600607687920-4e2a09cf159d','1618221195710-dd6b41faaea6'];
const bedroom=['1616594039964-ae9021a400a0','1616486338812-3dadae4b4ace','1600210492486-724fe5c67fb0','1618221195710-dd6b41faaea6'];
const themes = {
 forest:['Cabin','Woodland Lodge','a quiet wooded setting','slow mornings, woodland walks and evenings away from the city'],
 lake:['Lakehouse','Waterfront Cottage','a relaxed lakeside setting','coffee by the water and unhurried afternoons'],
 urban:['Loft','City Retreat','a convenient city location','neighborhood cafés, local restaurants and exploring downtown'],
 coast:['Villa','Coastal Cottage','a breezy coastal setting','beach days and relaxing evenings'],
 desert:['Hideaway','Desert Retreat','a peaceful desert-inspired setting','sunset views and quiet weekends'],
 mountain:['Chalet','Mountain Lodge','a scenic mountain setting','outdoor adventures and cozy evenings']
};
const reviewOpen=['We had a lovely weekend','A really comfortable place to unwind','Our stay was a pleasant surprise','The space felt welcoming from the moment we arrived','A great home base for our trip','We enjoyed the relaxed atmosphere','An excellent choice for a short getaway','Exactly the kind of escape we wanted','A comfortable and thoughtfully arranged stay','We would happily consider staying again'];
const reviewGood=['The place was tidy and the instructions were easy to follow.','Communication was clear and check-in was straightforward.','The layout worked well for our trip and the space felt comfortable.','We appreciated the peaceful evenings and easy arrival.','Everything felt well organized, and we enjoyed our time there.','The setting made it easy to relax after a day out.','We appreciated the clean space and helpful arrival details.','It was easy to settle in and enjoy the surrounding area.'];
const reviewMinor=['A few extra towels would have been helpful.','The arrival instructions could be a little more detailed.','We would have appreciated a slightly later checkout.','There was some minor noise during the afternoon.','The space was comfortable, though a couple of small touches could be improved.'];
const DAY=86400000;
function rng(seed){let x=seed>>>0;return ()=>{x=(1664525*x+1013904223)>>>0;return x/4294967296;};}
const dateAt=(base,n)=>new Date(base+n*DAY).toISOString().slice(0,10);
const photo=id=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;
function generate(){
 const random=rng(20261217); const pick=a=>a[Math.floor(random()*a.length)];
 return cities.flatMap((c,cityIndex)=>[0,1].map(variant=>{
  const [city,state,lat,lng,brand,kind,price]=c;
  const [suffixA,suffixB,setting,activity]=themes[kind];
  const i=cityIndex*2+variant;
  const cover=imageIds[kind][(cityIndex+variant)%imageIds[kind].length];
  const ids=[...new Set([cover,interior[(i+1)%interior.length],bedroom[(i+2)%bedroom.length],interior[(i+3)%interior.length],...imageIds[kind],...interior])].slice(0,5);
  const extras=variant?'A welcoming base for a longer getaway.':'A comfortable base for a weekend escape.';
  return {key:`SS-DEMO-${String(i+1).padStart(3,'0')}`,city,state,country:'United States',lat:Number((lat+(variant?0.012:-0.008)).toFixed(5)),lng:Number((lng+(variant?0.009:-0.007)).toFixed(5)),name:`${brand} ${variant?suffixB:suffixA}`,description:`Fictional demo stay in ${setting} in ${city}. Ideal for ${activity}. ${extras} Stock photos are illustrative. No real rental or payment.`,price:price+variant*35+Math.floor(random()*4)*5,ownerIndex:i%10===0?0:1+(i%12),photos:ids.map(photo)};
 }));
}
const FIXTURES=generate();
module.exports={
 async up(qi, Sequelize){
  const production=process.env.NODE_ENV==='production';
  if(production && process.env.STAYSCAPE_ALLOW_PRODUCTION_DEMO!=='1')throw Error('Demo data is blocked in production by default. Use an isolated demo database.');
  if(production && !process.env.SCHEMA)throw Error('SCHEMA is required for this production schema setup.');
  const table=name=>production?{tableName:name,schema:process.env.SCHEMA}:name;
  const tx=await qi.sequelize.transaction();
  const opts={transaction:tx};
  const select=(name,where={})=>qi.select(null,table(name),{where,raw:true,...opts});
  const insert=(name,rows)=>rows.length?qi.bulkInsert(table(name),rows,opts):Promise.resolve();
  const now=new Date(), base=Date.parse(now.toISOString().slice(0,10)+'T00:00:00Z');
  const stamp={createdAt:now,updatedAt:now};
  const random=rng(87324); const pick=a=>a[Math.floor(random()*a.length)];
  let added=0,photoCount=0,reviewCount=0,bookingCount=0;
  try{
   // Preserve the existing demo account and its password, or create it for a fresh database.
   let demo=(await select('Users',{username:'Demo-lition'}))[0];
   if(demo && demo.email!=='demo@user.io')throw Error('Demo username belongs to another account; refusing to overwrite it.');
   if(!demo){
    if((await select('Users',{email:'demo@user.io'})).length)throw Error('Demo email already belongs to a different account.');
    await insert('Users',[{firstName:'Jordan',lastName:'Taylor',email:'demo@user.io',username:'Demo-lition',hashedPassword:bcrypt.hashSync('password',10),...stamp}]);
    demo=(await select('Users',{username:'Demo-lition'}))[0];
   }
   const userIds=[Number(demo.id)];
   for(let i=0;i<names.length;i++){
    const [firstName,lastName]=names[i]; const username=`ss_demo_${String(i+1).padStart(2,'0')}`,email=`${username}@stayscape.invalid`;
    let user=(await select('Users',{username}))[0];
    if(user && user.email!==email)throw Error(`Username collision: ${username}`);
    if(!user){
     await insert('Users',[{firstName,lastName,username,email,hashedPassword:bcrypt.hashSync(crypto.randomBytes(24).toString('hex'),10),...stamp}]);
     user=(await select('Users',{username}))[0];
    }
    userIds.push(Number(user.id));
   }
   // Existing guest bookings are considered when selecting demo dates.
   const busy=new Map();
   for(const b of await select('Bookings',{userid:{[Sequelize.Op.in]:userIds}})){
    const id=Number(b.userid); if(!busy.has(id))busy.set(id,[]);
    busy.get(id).push([String(b.startDate).slice(0,10),String(b.endDate).slice(0,10)]);
   }
   const free=(id,start,end)=>!(busy.get(id)||[]).some(([a,b])=>a<end&&b>start);
   const reserve=(id,start,end)=>{if(!busy.has(id))busy.set(id,[]);busy.get(id).push([start,end]);};
   for(let i=0;i<FIXTURES.length;i++){
    const f=FIXTURES[i],ownerId=userIds[f.ownerIndex],address=`${f.key} (approximate location)`;
    // A stable marker ensures repeat runs add only missing fixtures, never rewrite existing listings.
    const existing=await select('Spots',{address});
    if(existing.length){if(existing.some(s=>Number(s.ownerId)!==ownerId))throw Error(`Listing marker collision: ${f.key}`);continue;}
    const {city,state,country,lat,lng,name,description,price}=f;
    await insert('Spots',[{ownerId,address,city,state,country,lat,lng,name,description,price,...stamp}]);
    const spot=(await select('Spots',{address,ownerId}))[0]; const spotid=Number(spot.id);added++;
    await insert('SpotImages',f.photos.map((url,j)=>({spotId:spotid,url,previewImage:j===0,...stamp})));photoCount+=f.photos.length;
    const bookings=[],reviews=[],reviewers=new Set();
    // Five historical stays and two upcoming stays in separate windows per property.
    for(let j=0;j<7;j++){
     const historical=j<5;
     let offset,nights,startDate,endDate,candidates=[];
     for(let attempt=0;attempt<70&&!candidates.length;attempt++){
      offset=historical?(-170+j*31+Math.floor(random()*18)):(j===5?1+Math.floor(random()*10):15+Math.floor(random()*10));
      nights=historical?2+Math.floor(random()*5):2+Math.floor(random()*3);
      startDate=dateAt(base,offset);endDate=dateAt(base,offset+nights);
      candidates=userIds.slice(1).filter(id=>id!==ownerId&&(!historical||!reviewers.has(id))&&free(id,startDate,endDate));
      // Give the existing demo account a mix of past and upcoming guest trips.
      if((i===1&&(j===2||j===5))||(i===2&&(j===4||j===6))){
       if(ownerId!==userIds[0]&&free(userIds[0],startDate,endDate)&&(!historical||!reviewers.has(userIds[0])))candidates=[userIds[0],...candidates];
      }
     }
     if(!candidates.length)throw Error(`Could not allocate a non-overlapping guest for ${f.key}`);
     const userid=candidates[0]===userIds[0]?candidates[0]:pick(candidates);
     reserve(userid,startDate,endDate);
     const bookingCreated=new Date(base+Math.min(0,offset-14)*DAY);
     bookings.push({spotid,userid,startDate,endDate,createdAt:bookingCreated,updatedAt:bookingCreated});
     if(historical){
      reviewers.add(userid);
      const roll=random(),stars=roll<0.07?3:roll<0.30?4:5;
      const review=`${pick(reviewOpen)}. ${pick(reviewGood)}${stars<5?' '+pick(reviewMinor):''}`.slice(0,255);
      const createdAt=new Date(base+(offset+nights+1)*DAY);
      reviews.push({spotid,userid,review,stars,createdAt,updatedAt:createdAt});
     }
    }
    await insert('Bookings',bookings);bookingCount+=bookings.length;
    await insert('Reviews',reviews);reviewCount+=reviews.length;
   }
   await tx.commit();
   console.log(`StayScape demo fixtures: ${added} new properties, ${photoCount} images, ${reviewCount} reviews, ${bookingCount} bookings. Existing data preserved.`);
  }catch(err){await tx.rollback();throw err;}
 },
 async down(){throw Error('Automatic rollback is disabled to avoid deleting guest or host activity. Restore a database backup instead.');},
};
