// Made by script-change/make-rules.js from Code.gs. Do not change it here.
const Rules = (() => {
'use strict';
const CATLIST = [
  ['others', 'Others', 0, ''],
  ['rent', 'Rent and maintenance', 1, 'rent,house rent,flat rent,room rent,pg rent,pg,hostel,hostel rent,office rent,society,society maintenance,society charge,flat maintenance,apartment maintenance,building maintenance,house maintenance,maintenance~,maintenance charge,maintenance bill,security deposit,rent deposit,house brokerage,nobroker,kiraya,makaan kiraya,clubhouse,parking rent'],
  ['help', 'House help', 1, 'maid,maid salary,cook,cook salary,gardener,mali,bai,kaam wali,kaamwali,driver,driver salary,househelp,house help,nanny,babysitter,baby sitter,ayah,caretaker,sweeper,cleaner,cleaning lady,watchman,security guard,guard,dhobi,ironing,iron wala,press wala,istri,laundry,dry clean,dry cleaning,dry cleaner,car cleaner,milkman,newspaper boy,garbage,garbage collection,servant,house cleaning,deep cleaning'],
  ['family', 'Parents and family', 0, 'mom,mummy,mum,maa,mother,dad,papa,father,parent,dadi,dada,nani,nana,grandparent,sister,didi,brother,bhai,bhaiya,behen,wife,husband,son,daughter,uncle,aunty,aunt,cousin,chacha,chachi,mama,mami,masi,mausi,bua,in laws,sasural,mother in law,father in law,family function,puja,pooja,pandit,havan,wedding,shaadi,shadi,engagement,pocket money'],
  ['grocery', 'Grocery', 0, 'grocery,groceries,ration,vegetable,veggie,sabzi,sabji,subzi,bhaji,fruit,milk,doodh,curd,dahi,lassi packet,buttermilk,chaas,paneer,butter,ghee,cheese,cream~,bread,bun,pav,rusk,egg,anda,atta,maida,besan,sooji,suji,rava,poha,flour,rice,chawal,basmati,dal,daal,pulse,rajma,chana,chole,moong,toor,urad,masoor,soya,sugar,cheeni,chini,jaggery,gud,salt,namak,oil,mustard oil,sunflower oil,olive oil,coconut oil,refined oil,masala,spice,haldi,turmeric,jeera,dhania,coriander,mirchi,chilli,hing,pepper,garlic,lahsun,ginger,adrak,mango,aam,banana,kela,apple,orange,santra,grape,papaya,watermelon,tarbooz,melon,guava,pomegranate,anar,pineapple,kiwi,pear,litchi,lychee,chikoo,chiku,sapota,coconut,nariyal,lemon,nimbu,berries,strawberry,strawberries,blueberries,onion,pyaz,potato,potatoes,aloo,tomato,tomatoes,tamatar,carrot,gajar,cucumber,kheera,capsicum,shimla mirch,cauliflower,gobi,gobhi,cabbage,spinach,palak,methi,bhindi,okra,brinjal,baingan,lauki,karela,beans,peas,matar,mushroom,corn,beetroot,radish,mooli,pumpkin,sweet potato,dry fruit,almond,badam,cashew,kaju,raisin,kishmish,walnut,akhrot,pista,dates,khajur,peanut,moongfali,makhana,tea powder,chai patti,coffee powder,biscuit,cookie,namkeen,chips,kurkure,maggi,noodle,pasta,macaroni,oats,cornflakes,muesli,cereal,jam,honey,ketchup,sauce,pickle,achar,papad,vermicelli,seviyan,chicken,mutton,fish,prawn,meat,keema,soft drink,coke,pepsi,water bottle,water can,bisleri,frooti,blinkit,zepto,instamart,swiggy instamart,bigbasket,big basket,bbnow,dmart,d mart,jiomart,reliance fresh,reliance smart,more supermarket,spencers,natures basket,country delight,milkbasket,licious,freshtohome,kirana,kiryana,supermarket,super market,provision,provision store,general store,detergent,surf excel,washing powder,ariel,tide,rin,vim,dishwash,dish wash,harpic,lizol,phenyl,floor cleaner,toilet cleaner,handwash,hand wash,soap,sabun,toothpaste,toothbrush,colgate,tissue,toilet paper,toilet roll,napkin,garbage bag,dustbin bag,foil,silver foil!,aluminium foil,agarbatti,matchbox,mosquito coil,good knight,all out,odonil,marie gold!'],
  ['health', 'Healthcare', 0, 'doctor,doctor fee,doctor visit,medicine,medical,medical store,dawai,dava,dawa,tablet strip,pharmacy,chemist,hospital,clinic,nursing home,blood test,lab test,test~,pathology,thyrocare,lal pathlab,checkup,check up,health checkup,full body checkup,dentist,dental,tooth,teeth,root canal,braces,physio,physiotherapy,physiotherapist,x ray,xray,scan,ct scan,mri,ultrasound,sonography,ecg,vaccine,vaccination,injection,vitamin,supplement,multivitamin,calcium,consultation,apollo,apollo pharmacy,pharmeasy,netmeds,tata 1mg,1mg,practo,medplus,spectacles,specs,chashma,glasses,eyeglasses,contact lens,lens,lenskart,eye test,eye checkup,eye doctor,surgery,operation,ambulance,therapy,therapist,counselling,psychologist,psychiatrist,dermatologist,skin doctor,gynaecologist,gynecologist,delivery hospital,paracetamol,crocin,dolo,cough syrup,syrup,bandage,band aid,dettol,sanitizer,sanitiser,mask,thermometer,bp machine,glucometer,sugar test,inhaler,ors,volini,vicks,balm,ointment,homeopathy,homeopathic,ayurvedic,ayurveda,patanjali medicine,sanitary pad,sanitary napkin,whisper pads,condom,pregnancy test'],
  ['insurance', 'Insurance', 1, 'insurance!,insurance premium!,health insurance!,term insurance!,life insurance!,car insurance!,bike insurance!,scooty insurance!,scooter insurance!,two wheeler insurance!,vehicle insurance!,travel insurance!,home insurance!,insurance renewal!,policy premium,premium~,lic,lic premium,mediclaim,policybazaar,acko,digit insurance!,hdfc ergo,star health'],
  ['food', 'Food and outings', 0, 'lunch,dinner,breakfast,brunch,supper,snack,nashta,khana,thali,meal,tiffin,mess,canteen,swiggy,zomato,eatsure,restaurant,dhaba,hotel khana,cafe,coffee,cappuccino,latte,chai,tea,pizza,burger,sandwich,sub sandwich,subway,wrap,roll,frankie,biryani,dosa,idli,vada,uttapam,sambar,paratha,roti,naan,butter chicken,tandoori,kebab,kabab,shawarma,ice cream,icecream,kulfi,gelato,dessert,cake,pastry,brownie,donut,doughnut,waffle,juice,sugarcane juice,coconut water,nariyal pani,milkshake,shake,smoothie,lassi,cold drink,soda,mocktail,starbucks,third wave,blue tokai,chaayos,chai point,ccd,cafe coffee day,barista,dominos,pizza hut,mcdonalds,mcd,kfc,burger king,haldiram,bikanervala,wow momo,behrouz,food,food delivery,street food,food court,hotel food,food at hotel,eating out,dining,fine dining!,samosa,kachori,jalebi,momo,momos,chaat,pani puri,panipuri,golgappa,gol gappe,bhel,sev puri,pav bhaji,vada pav,misal,dabeli,chole bhature,noodles plate,fried rice,manchurian,maggi point,sweet,mithai,ladoo,laddu,barfi,gulab jamun,rasgulla,chocolate,hot dog!,bar,pub,beer,wine,whisky,whiskey,vodka,rum,daaru,daru,alcohol,liquor,drink,drinks,hookah,sutta,cigarette,paan,gold flake!,treat,buffet,barbeque nation,catering,bakery'],
  ['fun', 'Entertainment', 0, 'movie,film,movie ticket,cinema,pvr,inox,cinepolis,bookmyshow,gold class!,concert,show ticket,comedy show,standup,stand up comedy,theatre,drama,play ticket,museum,zoo,aquarium ticket,amusement park,theme park,water park,wonderla,imagica,essel world,kidzania,exhibition,mela,circus,game,gaming,video game,playstation,ps5,ps4,xbox,steam,bgmi uc,bowling,arcade,smaaash,timezone,snooker,pool table,go karting,paintball,trampoline,laser tag,escape room,party,house party,disco,nightclub,club entry,dj,event ticket,match ticket,ipl ticket,garba pass,dandiya pass,picnic,outing,hobby,guitar,keyboard piano,board game,playing cards,camera rent'],
  ['commute', 'Commute', 0, 'uber,ola,rapido,indrive,namma yatri,blusmart,cab,taxi,bike taxi!,share cab,auto,auto fare,share auto,rickshaw,riksha,e rickshaw,tuk tuk,metro,metro card,metro recharge,local train,local pass,train pass,bus,bus pass,bus ticket,city bus,commute,office cab,carpool!,car pool!,quick ride,bike ride,office travel!,travel to office!,2 trip!!,3 trip!!,4 trip!!,5 trip!!,6 trip!!,yulu,ferry,tempo,shuttle,toto'],
  ['car', 'Fuel & repairs', 0, 'petrol,diesel,fuel,cng,cng gas,cng filling,gas filling,gas station,auto lpg,petrol pump,fuel pump,indian oil,indianoil,hp petrol,bharat petroleum,ev charging,ev charge,car charging,bike charging,scooty charging,charging station,car,bike,motorcycle,motorbike,bullet,scooty,scooter,scotty,scuty,activa,jupiter,access 125,vespa,ather,ola electric,ola scooter,two wheeler,2 wheeler,four wheeler,4 wheeler,vehicle,gaadi,gadi,car service,car servicing,car maintenance,car repair,car wash,car cleaning,car battery,car tyre,car part,car accessories,car cover,car polish,car paint,car denting,car mechanic,bike service,bike servicing,bike maintenance,bike repair,bike wash,bike part,bike battery,bike tyre,bike cover,scooty service,scooty servicing,scooty maintenance,scooty repair,scooty wash,scooty battery,scooty part,scooty tyre,scooter service,scooter servicing,scooter maintenance,scooter repair,activa service,activa repair,two wheeler service,vehicle service,vehicle maintenance,vehicle repair,auto repair,cycle repair,servicing,service~,service center,service centre,mechanic,garage,tyre,tire,tyre change,tube,puncture,panchar,puncher,air filling,nitrogen air,wheel,wheel alignment,wheel balancing,alignment,engine oil,oil change,gear oil,brake oil,brake,brake pad,clutch,clutch plate,clutch wire,spark plug,chain sprocket,bike chain,coolant,wiper,headlight,indicator,side mirror,silencer,horn,denting,denting painting,dent,towing,helmet,riding gear,seat cover,number plate,hsrp,gomechanic,parking,fastag!,toll,toll tax,challan,traffic fine,traffic challan,puc,pollution certificate,pollution check,road tax,rc transfer,rto,driving licence,driving license,driving school,learner licence'],
  ['travel', 'Travel', 0, 'flight,flight ticket,air ticket,airfare,airport,train,train ticket,irctc,tatkal,railway,bus trip,redbus,hotel,hotel stay,airbnb,oyo,resort,hostel stay,guest house,dharamshala,trip!,tour!,tour package,holiday,vacation!,visa,passport,forex,makemytrip,mmt,goibibo,cleartrip,yatra,easemytrip,ixigo,agoda,booking com,indigo,air india,vistara,akasa,spicejet,homestay,camping,trek,trekking,airline,airlines,airways,flight booking,flight change fee,flight cancellation,ticket cancellation,web check in,seat selection,boarding pass,baggage,excess baggage,extra baggage,air india express,air asia,emirates,etihad,qatar airways,singapore airlines,lufthansa,airport cab,airport taxi,airport drop,airport pickup,airport food,airport parking!,airport lounge,lounge access,duty free,rail ticket,railway ticket,train booking,train food,vande bharat,rajdhani,shatabdi,platform ticket,porter,coolie,railyatri,confirmtkt,bus booking,volvo,volvo bus,sleeper bus,night bus,abhibus,intercity bus,outstation,outstation cab,outstation taxi,self drive,self drive car!,car on rent!,bike on rent!,scooty on rent!,scooter on rent!,royal brothers,taxi for sightseeing,hotel booking,hotel room,hotel bill,room booking,stay,motel,lodge,villa,cottage,farmhouse,farm stay,zostel,hostelworld,dorm,dormitory,tent stay,treebo,fabhotel,ginger hotel,lemon tree,marriott,taj hotel,trivago,expedia,skyscanner,travel agent,travel agency,thomas cook,sotc,veena world,holiday package,travel package,honeymoon!,road trip,weekend trip,trip food,trip petrol,trip shopping,goa,manali,shimla,ladakh,kashmir trip,kerala trip,rajasthan trip,char dham,kedarnath,vaishno devi,tirupati,darshan ticket,pilgrimage,tirth yatra,tour guide,guide fee,entry ticket,entry fee,monument ticket,fort ticket,sightseeing bus,hop on hop off,ropeway,cable car,boating,boat ride,shikara,scuba,scuba diving,snorkeling,snorkelling,water sports,paragliding,parasailing,rafting,river rafting,bungee,skiing,snow gear,jeep safari,camel ride,horse ride,visa fee,visa appointment,vfs,passport fee,passport renewal,passport photo,forex card,currency exchange,foreign currency,travel card,travel sim,international sim,esim,tourist tax,city tax,airport tax,souvenir,fridge magnet,cloak room,travel pillow,neck pillow,travel adapter,travel kit,packing cube,sleeping bag,camping tent,trekking pole,trekking shoes,luggage lock,luggage wrap,car rental!,car rent!,rental car!,car hire!,bike rent!,bike rental!,scooty rent!,scooter rent!,zoomcar,sightseeing,travel,travelling,luggage,suitcase,trolley bag,backpack,rucksack,travel bag,cruise,houseboat,safari'],
  ['power', 'Electricity, water and gas', 1, 'electricity,electricity bill,electric bill,light bill,bijli,bijli bill,current bill,power bill,water bill,water tanker,tanker,bescom,mseb,msedcl,tata power,adani electricity,torrent power,bses,uppcl,dhbvn,png bill,png gas,piped gas,igl,mgl,adani gas,mahanagar gas,indane,hp gas,bharat gas,gas,gas bill,gas booking,gas cylinder,cylinder,lpg,lpg cylinder,gas refill,inverter,inverter battery,generator diesel!,solar'],
  ['phone', 'Phone and internet', 1, 'recharge,mobile recharge,phone recharge,mobile bill,phone bill,wifi,wi fi,wifi bill,internet,internet bill,broadband,fiber,fibernet,act fibernet,hathway,airtel,airtel recharge,jio,jio recharge,jiofiber,vodafone,idea recharge,vi recharge,bsnl,postpaid,prepaid,data pack,top up,sim,sim card,dth,dth recharge,tata sky,tata play,dish tv,d2h,cable tv,cable bill,landline,isd pack,international roaming'],
  ['subs', 'Subscriptions', 1, 'subscription,netflix,spotify,prime,amazon prime,prime video,hotstar,jiohotstar,disney hotstar,sonyliv,sony liv,zee5,jiocinema,youtube premium,yt premium,apple music,apple tv,apple one,gaana,wynk,audible,kindle unlimited,icloud,google one,google drive storage,google storage,dropbox,microsoft 365,office 365,canva,chatgpt,openai,claude,gemini,copilot,notion,linkedin premium,adobe,vpn,hosting,domain,times prime,swiggy one,zomato gold!,membership,newspaper,magazine,news app'],
  ['loan', 'Loans and EMI', 1, 'emi!,loan!,loan emi!,home loan!,car loan!,bike loan!,personal loan!,education loan!,gold loan!!,loan repayment!,loan interest!,bajaj finserv,bajaj finance,credit card bill,credit card payment,card bill,credit card due,simpl,lazypay,slice card,udhaar,udhar,byaj'],
  ['save', 'Savings and investments', 1, 'sip,mutual fund,mutual fund sip,mf sip,fixed deposit,fd,recurring deposit,rd,ppf,epf,vpf,nps,nsc,kvp,sukanya,sukanya samriddhi,post office saving,investment,invest,investing,stock,stock market,share market,share purchase,zerodha,groww,upstox,angel one,kuvera,smallcase,demat,brokerage,etf,index fund,gold etf!!,digital gold!!,gold bond!!,sovereign gold bond!!,gold sip!!,gold scheme!!,sgb,crypto,bitcoin,chit fund,chit,saving,savings,emergency fund,ulip'],
  ['tax', 'Taxes and bank charges', 0, 'income tax,advance tax,self assessment tax,tax,tds,gst,property tax,house tax,professional tax,itr,itr filing,tax filing,ca fee,chartered accountant,bank charge,bank fee,atm charge,annual fee,card annual fee,credit card fee,card fee,joining fee,late fee,late payment fee,penalty,fine,interest charge,processing fee,forex markup,convenience fee,platform fee,stamp duty,stamp paper,registration fee,registry,notary,affidavit,legal fee,lawyer,advocate,court fee,pan card,aadhaar,aadhar,minimum balance charge'],
  ['kids', 'Kids and education', 0, 'school,school fee,school bus,school trip!!,college trip!!,school bag,school uniform,uniform,college,college fee,university,semester fee,tuition,tuition fee,coaching,coaching fee,course,online course,book,textbook,notebook,novel,class,classes,udemy,coursera,unacademy,byjus,physics wallah,upgrad,skillshare,workshop,training,certification,exam,exam fee,exam form,admission,admission fee,toy,toy car!,toy gun,lego,diaper,pampers,huggies,baby wipes,baby food,cerelac,baby product,baby cloth,firstcry,stroller,pram,cradle,stationery,stationary,pen,pencil,eraser,geometry box,xerox,photocopy,print out,printout,printing,daycare,day care,creche,playschool,play school,library,music class,dance class,drawing class,art class,skating class,swimming class,project material,picnic fee,kids'],
  ['clothes', 'Clothes and accessories', 0, 'clothes,cloth,clothing,kapde,kapda,garment,shirt,tshirt,t shirt,tee,polo,top,jeans,trouser,pant,chinos,cargo,shorts,pyjama,pajama,night suit,nightwear,track pant,tracksuit,dress,gown,frock,skirt,legging,palazzo,saree,sari,blouse,kurta,kurti,salwar,suit piece,dupatta,lehenga,sherwani,dhoti,lungi,suit,blazer,tie,jacket,sweater,sweatshirt,hoodie,cardigan,shawl,stole,scarf,muffler,gloves,cap,hat,raincoat,umbrella,shoe,shoes,sandal,slipper,chappal,crocs,sneaker,heels,boot,juti,jutti,sock,bag,handbag,sling bag,tote,purse,clutch bag,wallet,belt,watch,sunglasses,goggles,hair band,hairband,hair clip,clutcher,earring,necklace,bangle,bracelet,anklet,artificial!!,artificial jewellery!!,artificial jewelry!!,imitation!!,imitation jewellery!!,fake jewellery!!,fake gold!!,junk jewellery!!,fashion jewellery!!,oxidised!!,oxidized!!,gold plated!!,silver plated!!,one gram gold!!,1 gram gold!!,myntra,ajio,zara,nykaa fashion,h and m,uniqlo,max fashion,westside,zudio,pantaloons,lifestyle store,shoppers stop,trends,fabindia,manyavar,biba,levis,nike,adidas,puma,bata,tailor,stitching,alteration,darzi,innerwear,undergarment,underwear,bra,panty,brief,vest,banian'],
  ['jewel', 'Jewellery', 0, 'jewellery,jewelry,jewelery,jewellry,jwellery,jewel,jeweller,jewellers,jeweler,gold!,golden ring,gold ring!,gold chain!,gold coin!,gold earring!,gold bangle!,silver!,silver coin!,diamond!,diamond ring!,platinum!,sona chandi!,chandi!,solitaire,gemstone,ruby,emerald,sapphire,neelam,pukhraj,ring~,finger ring,pendant,locket,mangalsutra,nath,nose pin,nose ring,payal,bichiya,toe ring,jhumka,kada,kundan,polki,zevar,jevar,gehna,gehne,gahna,making charge,hallmark,tanishq!,mia tanishq!,kalyan jewellers!,malabar gold!,joyalukkas!,senco,caratlane!,bluestone!,giva,pc jeweller,orra,tribhovandas,tbz,grt,pn gadgil'],
  ['care', 'Personal care', 0, 'salon,saloon,haircut,hair cut,hair spa,hair color,hair colour,hair dye,mehndi,mehendi,henna,spa,massage,barber,shaving,shave,beard,trim,razor,gillette,trimmer blade,waxing,threading,eyebrow,facial,gold facial!!,diamond facial!!,cleanup,clean up,bleach,manicure,pedicure,nail art,nail polish,parlour,parlor,beauty parlour,beautician,makeup,make up,cosmetic,lipstick,kajal,foundation,compact,eyeliner,mascara,skincare,skin care,sunscreen,moisturizer,moisturiser,serum,toner,face wash,facewash,face mask,face pack,scrub,shampoo,conditioner,hair oil,hair serum,hair gel,face cream,cold cream,lip balm,body lotion,lotion,vaseline,nivea,deo,deodorant,perfume,attar,talcum powder,nykaa,purplle,mamaearth,urban company salon,tattoo'],
  ['fit', 'Fitness and sports', 0, 'gym,gym fee,gym membership,golds gym!!,cult,cult fit,cult pass,anytime fitness,fitness,personal trainer,trainer fee,yoga,yoga class,yoga mat,zumba,zumba class,pilates,crossfit,aerobics,swimming,swimming pool,badminton,badminton court,shuttlecock,racket,racquet,cricket,cricket bat,cricket kit,football,basketball,volleyball,tennis,table tennis,turf,turf booking,ground booking,court booking,playo,skating,skates,cycling,cycle,bicycle,exercise bike!,dumbbell,treadmill,gym equipment,protein powder,whey,whey protein,creatine,protein bar,marathon,running event,decathlon,sports,sport,sports shoes,jersey,karate,taekwondo,boxing,martial arts'],
  ['repair', 'Home repairs', 0, 'repair~,home repair,house repair,plumber,plumbing,electrician,electrical work,carpenter,mistri,mistry,mason,painter,painting work,wall paint,paint~,whitewash,putty,ac service,ac servicing,ac repair,ac gas,ac gas filling,ac cleaning,ac installation,appliance repair,fridge repair,washing machine repair,tv repair,microwave repair,cooler repair,fan repair,geyser repair,chimney cleaning,chimney service,ro service,ro repair,ro filter,water purifier service,aquaguard service,tap,tap repair,pipe,leakage,seepage,waterproofing,tank cleaning,drain cleaning,drain,sewage,switch board,wiring,fuse,door repair,lock repair,locksmith,key maker,duplicate key,glass work,tile work,flooring,false ceiling,pest control,termite,cockroach control,urban company,urbancompany,urban clap,hardware,hardware store,cement,renovation,house painting'],
  ['house', 'Furniture and kitchen', 0, 'furniture,sofa,bed,cot,mattress,gadda,table,dining table,study table,chair,office chair,stool,almirah,almari,wardrobe,cupboard,shelf,rack,shoe rack,drawer,lamp,light bulb,bulb,led bulb,tube light,tubelight,curtain,parda,blinds,carpet,rug,doormat,door mat,bedsheet,bed sheet,chadar,blanket,kambal,quilt,razai,pillow,takiya,pillow cover,cushion,towel,tauliya,utensil,bartan,cookware,kitchen,pan,tawa,kadai,cooker,pressure cooker,knife,spoon,plate,bowl,glass set,cup,mug,bottle,steel bottle,flask,lunch box,tiffin box,container,storage box,mixer,mixer grinder,grinder,juicer,blender,toaster,kettle,induction,gas stove,stove,oven,otg,microwave,air fryer,fridge,refrigerator,washing machine,dishwasher,vacuum cleaner,water purifier,ro,aquaguard,air purifier,ac,air conditioner,cooler,fan,ceiling fan,heater,room heater,geyser,iron,chimney,crockery,decor,home decor,showpiece,wall clock,clock,photo frame,mirror,ikea,pepperfry,urban ladder,home centre,plant,vase,flower pot,pot,gamla,nursery plant,broom,jhadu,mop,pocha,bucket,balti,dustbin,hanger,mosquito net'],
  ['gadgets', 'Gadgets', 0, 'laptop,macbook,computer,desktop,pc,charger,phone charger,car charger!,adapter,headphone,earphone,earbud,airpods,airdopes,neckband,speaker,bluetooth speaker,soundbar,alexa,echo dot,iphone,ipad,tablet,mobile,mobile phone,new phone,phone,phone case,phone cover,mobile cover,back cover,screen guard,tempered glass,phone repair,mobile repair,screen replacement,laptop repair,keyboard,mouse,monitor,printer,ink cartridge,cartridge,webcam,router,power bank,powerbank,cable,usb cable,data cable,hdmi,extension board,pendrive,pen drive,memory card,sd card,hard disk,hard drive,ssd,laptop ram,smartwatch,smart watch,fitness band,camera,dslr,tripod,gopro,drone,tv,smart tv,television,projector,fire stick,firestick,kindle,battery cell,remote,croma,reliance digital,vijay sales,electronics,gadget,software,antivirus'],
  ['pets', 'Pets', 0, 'pet,pet food!,dog,dog food!,puppy,cat,cat food!,kitten,cat litter!,pedigree,whiskas,royal canin,drools,vet,veterinary,vet visit,dog walker,dog grooming,pet grooming,pet boarding,pet shop,supertails,heads up for tails,leash,fish tank,fish food!,aquarium,bird food!'],
  ['gifts', 'Gifts and lifafa', 0, 'gift,birthday gift,anniversary gift,wedding gift,return gift,gift card,gift voucher,present,bouquet,flower,flowers,phool,greeting card,lifafa,shagun,shagan,rakhi,eidi,diwali gift,sweets box gift,birthday,anniversary,baby shower,housewarming,ferns n petals,fnp,igp,archies,cracker,crackers,patakha,diya,rangoli,holi colour,gulal,decoration,balloon'],
  ['charity', 'Charity', 0, 'charity,donation,donate,daan,dakshina,chanda,temple,mandir,gurudwara,gurdwara,church,mosque,masjid,zakat,sadaqah,tithe,langar,bhandara,ngo,orphanage,old age home,cry foundation,unicef,give india,ketto,milaap,relief fund,beggar,blood donation'],
];
const RENAMED = [['car', 'Car, bike and fuel'], ['repair', 'Repairs']];
const OWN = 1000;
const BIG = 5000; // any single expense this large is counted once in the month-end estimate, like a bill
const SMALL = 2000; // up to here an expense counts fully as day-to-day spending; from here to BIG, less and less
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];
let S = null, CATS = [], FIXED = [], WORDS = [], CATKEYS = {};
function inr_(n) {
  if (n < 0) return '-' + inr_(-n);
  const paise = Math.round(n * 100) % 100;
  const s = String(Math.floor(Math.round(n * 100) / 100));
  const whole = s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  return paise ? whole + '.' + ('0' + paise).slice(-2) : whole;
}
function short_(n) {
  const f = (v, u) => (Math.round(v * 10) / 10).toString() + u;
  if (n < 0) return '₹-' + short_(-n).slice(1);
  if (n >= 1e7) return '₹' + f(n / 1e7, 'Cr');
  if (n >= 1e5) return '₹' + f(n / 1e5, 'L');
  if (n >= 1e3) return '₹' + f(n / 1e3, 'K');
  return '₹' + Math.round(n);
}
function nice_(v) {
  if (!(v > 0)) v = 1000;
  const raw = v / 3, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(k => k * p).find(st => st >= raw);
  const max = Math.ceil(v * 1.05 / step) * step, ticks = [];
  for (let t = 0; t <= max + step / 2; t += step) ticks.push(t);
  return { max, ticks };
}
function round100_(n) { return Math.round(n / 100) * 100; }
function money_(v) { return Math.round(Number(String(v).replace(/[₹,\s]/g, '')) * 100) / 100; }
function dayLabel_(date) { return Number(date.slice(8, 10)) + ' ' + MON[Number(date.slice(5, 7)) - 1]; }
function monthName_(m) { return MONTH[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4); }
function shift_(month, k) {
  const t = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + k, 1);
  return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2);
}
function daysIn_(month) { return new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate(); }
function sum_(rows) { return rows.reduce((t, r) => t + r.amt, 0); }
function group_(rows, key) {
  const out = {};
  rows.forEach(r => { out[r[key]] = (out[r[key]] || 0) + r.amt; });
  return out;
}
function running_(rows, days) {
  const out = new Array(days).fill(0);
  rows.forEach(r => { if (r.day >= 1 && r.day <= days) out[r.day - 1] += r.amt; });
  for (let i = 1; i < days; i++) out[i] += out[i - 1];
  return out;
}
function addDays_(day, n) { return new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
function realDate_(s) {
  const t = Date.parse(s + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
function plain_(s) { return ' ' + String(s).toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' '; }
function itemKey_(item) { return plain_(plain_(item).replace(/ refund(?:s|ed)?(?= )/g, ' ')); }
function readCats_() {
  const list = t => String(t || '').toLowerCase().split(',').map(w => [plain_(w).trim(), /~/.test(w) ? 1 : plain_(w).trim().length + 50 * (w.split('!').length - 1)]).filter(w => w[0]);
  CATS = S.cats.map(c => c.name);
  FIXED = S.cats.filter(c => c.bill).map(c => c.name);
  CATKEYS = {};
  RENAMED.forEach(([id, old]) => { const c = S.cats.find(x => x.id === id); if (c) CATKEYS[old.toLowerCase()] = c.name; });
  CATS.forEach(c => { CATKEYS[c.toLowerCase()] = c; });
  WORDS = [];
  S.cats.forEach((c, i) => {
    const built = CATLIST.find(x => x[0] === c.id);
    list(built && built[3]).forEach(([w, weight]) => WORDS.push([i, w, weight]));
    list(c.words).forEach(([w]) => WORDS.push([i, w, w.length + OWN]));
  });
}
function memory_(rows) {
  const items = {}, words = {}, known = {};
  rows.forEach(r => {
    if (r.guess || CATS.indexOf(r.cat) < 0 || (r.cat === CATS[0] && !r.picked)) return;
    const key = itemKey_(r.item);
    if (!key.trim()) return;
    // An item that a key word put in place teaches nothing new. Without this, better key words would never get a chance.
    if (!r.picked && r.id && (key in known ? known[key] : known[key] = wordCat_(key) > 0)) return;
    items[key] = r.cat;
    if (r.cat === CATS[0]) return;
    key.trim().split(' ').filter(w => w.length > 2 && !/^\d+$/.test(w)).forEach(w => {
      const c = Object.prototype.hasOwnProperty.call(words, w) ? words[w] : words[w] = {};
      c[r.cat] = (c[r.cat] || 0) + 1;
    });
  });
  return { items, words };
}
function pickCat_(x, past) {
  if (x.cat) {
    const c = matchCat_(x.cat);
    if (c) return { cat: c, sure: true };
  }
  const key = itemKey_(x.item), sure = !x.cat; // a "category" that matched nothing always needs a look
  const own = wordCat_(key, OWN);
  if (own) return { cat: CATS[own], sure };
  if (Object.prototype.hasOwnProperty.call(past.items, key)) return { cat: past.items[key], sure };
  const word = wordCat_(key);
  if (word) return { cat: CATS[word], sure };
  const near = nearCat_(key);
  if (near) return { cat: CATS[near], sure: false };
  const score = {};
  key.trim().split(' ').forEach(w => {
    const c = Object.prototype.hasOwnProperty.call(past.words, w) ? past.words[w] : {};
    const all = Object.keys(c).reduce((t, k) => t + c[k], 0);
    Object.keys(c).forEach(k => { score[k] = (score[k] || 0) + c[k] / all; });
  });
  const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  return { cat: best || CATS[0], sure: false };
}
function wordCat_(key, least) {
  let best = 0, len = least || 0;
  WORDS.forEach(([i, w, weight]) => {
    if (weight > len && [w, w + 's', w + 'es'].some(v => key.indexOf(' ' + v + ' ') >= 0)) { best = i; len = weight; }
  });
  return best;
}
function nearCat_(key) {
  const found = {};
  key.trim().split(' ').filter(t => t.length >= 5 && /^[a-z]+$/.test(t)).forEach(t => WORDS.forEach(([i, w]) => {
    if (i && w.length >= 5 && w[0] === t[0] && Math.abs(w.length - t.length) <= 1 && w.indexOf(' ') < 0 && oneOff_(t, w)) found[i] = true;
  }));
  const list = Object.keys(found);
  return list.length === 1 ? Number(list[0]) : 0;
}
function oneOff_(a, b) {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}
function matchCat_(text) {
  const x = plain_(text).trim();
  if (!x) return '';
  const names = CATS.map(c => plain_(c).trim());
  let i = names.indexOf(x);
  if (i < 0) i = names.findIndex(n => n.indexOf(x) === 0);
  if (i < 0) i = names.findIndex(n => (' ' + n).indexOf(' ' + x) >= 0);
  if (i < 0) i = wordCat_(' ' + x + ' ') || -1;
  return i < 0 ? '' : CATS[i];
}
function repeat_(x, r) {
  const same = plain_(r.item) === plain_(x.item), gap = Math.abs(Date.parse(r.date) - Date.parse(x.date)) / 864e5;
  if (r.auto) return x.amount > 0 && r.ym === x.date.slice(0, 7) && (same || (r.amt === x.amount && r.cat === x.cat));
  if (r.amt !== x.amount) return false;
  if (r.who === x.who) return same && gap === 0;
  return (same || (r.cat === x.cat && x.cat !== CATS[0])) && gap <= (FIXED.indexOf(x.cat) >= 0 ? 7 : 1);
}
function parseText_(text, today, people) {
  const out = { entries: [], problems: [] };
  text.split(/[\n;]+/).forEach(line => {
    if (!line.trim()) return;
    const from = out.entries.length, got = takePayer_(line, people);
    if (got.line.trim()) parseLine_(got.line, today, out);
    else out.problems.push('What did ' + got.who + ' pay for?');
    out.entries.slice(from).forEach(x => {
      x.who = got.who;
      if (between_(x.item, people)) out.problems.push('Is ₹' + inr_(Math.abs(x.amount)) + ' money between you? Leave it out, since you share one list. If it was spent, say on what.');
    });
  });
  return out;
}
function takePayer_(line, people) {
  let who = '';
  const names = '(' + people.slice().sort((a, b) => b.length - a.length).join('|') + ')';
  const take = pattern => {
    line = line.replace(new RegExp(pattern, 'i'), (m, name) => {
      if (who) return m;
      who = people.find(w => w.toLowerCase() === name.toLowerCase());
      return ' ';
    });
  };
  take('\\bpaid\\s+by\\s+' + names + '\\b(?![\'’])');
  take('\\b' + names + '\\s+(?:has\\s+)?paid\\b(?!\\s+(?:back|by|me|to)\\b)(?:\\s+for\\b)?');
  return { line, who };
}
function between_(item, people) {
  const rest = item.replace(new RegExp('\\b(?:' + people.join('|') + ')\\b', 'gi'), '\u0003');
  return /\u0003/.test(rest) && !rest.replace(/\b(?:sent|send|gave|given|lent|paid|transfer|transferred|returned|got|received|took|borrowed|back|refund|to|from|me|i|ko|ne|se|diye|diya|money|cash|upi)\b/gi, ' ').replace(/[\u0003\s]+/g, '');
}
function parseLine_(line, today, out) {
  const filler = /^(i|we|paid|pay|spent|bought|gave|got|for|on|at|to|of|in|and|the|a|an|is|was)$/i;
  const joiner = /^(with|to|for|at|from|in|by|via|of|on|per)$/i;
  const paidBy = /^(paid|upi|cash|card|credit|debit|gpay|google|pay|phonepe|paytm|online|by|via|through|using|in|with|and)$/i;
  const model = /^(iphone|ipad|galaxy|pixel|redmi|oneplus|sector|platform|terminal|gate|no|number)$/i;
  const count = /^(trips?|tickets?|people|persons?|pax|plates?|cups?|nights?|days?|months?|hours?|packets?|packs?|boxes|box|bottles?|seats?|seaters?|friends?|guests?|kids?|times)$/i;
  const many = /^(people|persons?|pax|friends?|guests?|kids?|nights?|days?|months?|hours?)$/i;
  const size = /^(inch|inches|watts?|volts?|mah|mbps|sqft|mins?|minutes?|yrs?|years?|weeks?)$/i;
  const unit = /^(kgs?|g|gms?|grams?|l|ltrs?|lit(?:er|re)s?|ml|dozen|pcs?|pieces?|km|gb|mb)$/i;
  const times = { k: 1e3, thousand: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 };
  const clean = words => {
    const w = words.slice();
    while (w.length && filler.test(w[0])) w.shift();
    while (w.length && filler.test(w[w.length - 1])) w.pop();
    return w.join(' ').slice(0, 80).trim();
  };
  const bad = msg => { out.problems.push(msg); };
  const dates = [];
  let s = line.replace(/(\d)\s*(?:rs\.?|inr|rupees?)(?![a-z])/gi, '$1 ').replace(/(^|[^a-z])(?:rs\.?|inr)\s*(?=\d)/gi, '$1 ')
    .replace(/₹/g, ' ').replace(/(\d)\s*\/-/g, '$1 ')
    .replace(/\d{1,3}(?:,\d{2,3})*,\d{3}(?!\d)/g, m => m.replace(/,/g, ''));
  s = findDates_(s, today, dates);
  s = s.replace(/\b(?:got|received)\s+(?:(?:my|the|our)\s+)?(?:money\s+)?(?:back\s+(\d+(?:\.\d+)?k?)\b|(\d+(?:\.\d+)?k?)\s+back\b)/gi, (m, a, b) => 'refund ' + (a || b));
  const notes = [], plain = s.replace(/\([^()\u0001]*\)/g, ' ');
  if (/\d/.test(plain.replace(/\u0001\d+\u0001/g, ''))) {
    s = s.replace(/\(([^()\u0001]*)\)/g, (m, t) => t.trim() ? ' \u0002' + (notes.push(t.trim()) - 1) + '\u0002 ' : ' ');
  }
  const cents = n => String(Math.round(n * 100) / 100);
  s = s.replace(/(^|\s)(\d+(?:\.\d+)?)\s+[x×*]\s+(\d+(?:\.\d+)?)(?=\s|$)/gi, (m, a, b, c) => a + cents(b * c));
  if (/^\D*\d+\s*[x×*]\s*\d+(?:\.\d+)?\D*$/i.test(s)) s = s.replace(/(\d+)\s*[x×*]\s*(\d+(?:\.\d+)?)/i, (m, a, b) => cents(a * b));
  s = s.replace(/(^|\s)(\d+(?:\.\d+)?(?:\s*\+\s*\d+(?:\.\d+)?)+)(?=\s|$)/g, (m, a, sum) => a + cents(sum.split('+').reduce((t, n) => t + Number(n), 0)));
  s = s.replace(/[:=]|[-–—](?=\d)/g, ' ').replace(/[,+&]/g, ' , ');
  const raw = s.split(/\s+/).filter(t => t && !/^[-–—.]+$/.test(t));
  const toks = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i].replace(/^[("]+|[)".!?]+$/g, '');
    if (!t) continue;
    const note = t.match(/^\u0002(\d+)\u0002$/);
    if (note) { toks.push({ t: 'note', v: '(' + notes[Number(note[1])] + ')' }); continue; }
    const day = t.match(/^\u0001(\d+)\u0001$/), num = t.match(/^(\d+(?:\.\d+)?|\.\d+)(k|lakhs?|lacs?|cr|crores?)?$/i);
    if (day) toks.push({ t: 'date', v: dates[Number(day[1])] });
    else if (t === ',') toks.push({ t: ',' });
    else if (num) {
      const next = (raw[i + 1] || '').replace(/[.!?]+$/, '').toLowerCase();
      if (!num[2] && unit.test(next)) { toks.push({ t: 'word', v: t + ' ' + raw[++i] }); continue; }
      const more = raw.slice(i + 1).some(y => /^[("]*\d+(\.\d+)?(k|lakhs?|lacs?|cr|crores?)?[)".!?]*$/i.test(y)), last = toks[toks.length - 1];
      if ((more || toks.some(y => y.t === 'num')) && ((/^\d$/.test(t) && count.test(next)) || (/^\d\d$/.test(t) && many.test(next)))) { toks.push({ t: 'word', v: t + ' ' + raw[++i] }); continue; }
      if (more && /^\d\d?$/.test(t) && last && last.t === 'word' && model.test(last.v)) { last.v += ' ' + t; continue; }
      let mult = num[2] ? times[num[2].toLowerCase()] : 1;
      if (!num[2] && times[next]) { mult = times[next]; i++; }
      toks.push({ t: 'num', v: Math.round(Number(num[1]) * mult * 100) / 100, text: t });
    } else {
      const glued = toks.length && t.match(/^(\d{2,})([a-z]{3,})$/i);
      if (glued && ![unit, count, many, size].some(r => r.test(glued[2])) && !times[glued[2].toLowerCase()]) {
        bad('Put a space between ' + glued[1] + ' and ' + glued[2] + '.');
        return;
      }
      toks.push({ t: 'word', v: t });
    }
  }
  const at = toks.findIndex(t => t.t === 'word' && /^category$/i.test(t.v));
  let catText = '';
  if (at >= 0) {
    let end = at + 1;
    const words = [], rest = [];
    for (; end < toks.length && toks[end].t !== ','; end++) {
      if (toks[end].t === 'num') { bad('Put "category ..." after the amount, at the end of its own line.'); return; }
      (toks[end].t === 'word' ? words : rest).push(toks[end].t === 'word' ? toks[end].v : toks[end]);
    }
    if (toks.slice(end).some(t => t.t === 'num')) { bad('Put "category ..." after the amount, at the end of its own line.'); return; }
    catText = words.join(' ');
    toks.splice(at, end - at, ...rest);
  }
  const main = toks.filter(t => t.t === 'num' || (t.t === 'word' && !filler.test(t.v)));
  if (!main.some(t => t.t === 'num')) { bad('No amount for "' + line.trim().slice(0, 40) + '".'); return; }
  const amountFirst = main[0].t === 'num' && main[main.length - 1].t === 'word';
  const list = [];
  let words = [], lead = '', pending = '';
  const finish = () => {
    const x = list[list.length - 1];
    if (x) x.item = clean(words);
    words = [];
  };
  toks.forEach((t, i) => {
    if (t.t === 'word') words.push(t.v);
    else if (t.t === 'note') {
      if (amountFirst || clean(words) || !list.length) words.push(t.v);
      else list[list.length - 1].item = (list[list.length - 1].item + ' ' + t.v).slice(0, 80);
    } else if (t.t === 'date') {
      if (!amountFirst && clean(words) && !(list.length && words.every(w => paidBy.test(w)))) pending = t.v;
      else if (lead || !list.length) lead = t.v;
      else list.forEach(x => { if (!x.date) x.date = t.v; });
    } else if (t.t === 'num') {
      if (amountFirst) {
        finish();
        list.push({ item: '', amount: t.v, date: lead });
        return;
      }
      if (!clean(words) && !list.length && toks.slice(i + 1).some(y => y.t === 'word' && !filler.test(y.v))) {
        words = [t.text];
        return;
      }
      if (list.length) while (words.length > 1 && paidBy.test(words[0]) && clean(words.slice(1))) words.shift();
      list.push({ item: clean(words), amount: t.v, date: pending || lead });
      words = [];
      pending = '';
    }
  });
  if (amountFirst) finish();
  else if (clean(words) && !(list.length && words.every(w => paidBy.test(w)))) {
    if (list.length && (joiner.test(words[0]) || /^\d+ /.test(words[0]) || /^(?:refund(?:s|ed)?|cash\s?back)$/i.test(list[list.length - 1].item))) {
      const x = list[list.length - 1];
      x.item = (x.item + ' ' + words.join(' ')).slice(0, 80).trim();
      if (pending && !x.date) x.date = pending;
    } else bad('No amount for "' + clean(words) + '".' + (list.length === 1 && list[0].item ? ' If it is part of "' + list[0].item + '", type it before the amount.' : ''));
  }
  if (catText && list.length) list[list.length - 1].cat = catText;
  list.forEach(x => {
    if (!x.item) bad('What was ₹' + x.amount + ' for?');
    else if (!x.cat && income_(x.item)) bad('"' + x.item + '" looks like money you received. This page is only for spending, so leave it out. If you paid it to someone, say who, like: maid salary 5000.');
    else if (!(x.amount > 0)) bad('The amount for "' + x.item + '" is zero.');
    else if (x.amount > 1e7) bad('₹' + x.amount + ' for "' + x.item + '" looks too big.');
    out.entries.push({ item: x.item, amount: refund_(x.item) ? -x.amount : x.amount, date: x.date || today, cat: x.cat || '' });
  });
}
function refund_(item) {
  return /\brefund(?:s|ed)?\b/i.test(item) ||
    /\bcash\s?back\b(?!\s+(?:(?:credit|debit)\s+)?card\b)(?!.*\b(?:fees?|charges?)\b)/i.test(item);
}
function income_(item) {
  const words = item.toLowerCase().split(/[^a-z]+/).filter(w => w);
  const extra = /^(my|our|got|received|credited|monthly|month|this|last|for|of|from|office|company|job|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)$/;
  const pay = /^(salary|income|stipend|dividends?)$/;
  return words.some(w => pay.test(w)) && words.every(w => pay.test(w) || extra.test(w));
}
function findDates_(s, today, dates) {
  const mon = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  const names = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const week = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const thisYear = Number(today.slice(0, 4)), now = Date.parse(today + 'T00:00:00Z');
  const mark = d => ' \u0001' + (dates.push(d) - 1) + '\u0001 ';
  const make = (y, m, d) => {
    const f = yy => yy + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
    if (y) return realDate_(f(y)) ? f(y) : '';
    return [thisYear - 1, thisYear, thisYear + 1].map(f).filter(realDate_)
      .sort((a, b) => Math.abs(Date.parse(a) - now) - Math.abs(Date.parse(b) - now))[0] || '';
  };
  const near = y => Math.abs(Number(y) - thisYear) <= 1;
  const word = (m, d, name, y) => {
    const useYear = y && near(y), got = make(useYear ? Number(y) : 0, names.indexOf(name.slice(0, 3).toLowerCase()) + 1, Number(d));
    return got ? mark(got) + (y && !useYear ? y : '') : m;
  };
  return s
    .replace(/\b(\d{1,2}|a|one)\s+(day|week)s?\s+(?:ago|back)\b/gi, (m, n, w) => mark(addDays_(today, -(Number(n) || 1) * (/week/i.test(w) ? 7 : 1))))
    .replace(/\blast\s+week\b(?!['’])/gi, () => mark(addDays_(today, -7)))
    .replace(/(?:\bon\s+)?\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/gi, (m, y, mo, d) => { const got = make(Number(y), Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(/(?:\bon\s+)?\b(\d{1,2})([\/.-])(\d{1,2})\2(20\d\d|\d\d)\b/gi, (m, d, x, mo, y) => { const got = make(Number(y.length === 2 ? '20' + y : y), Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(/(?:\bon\s+)?\b(\d{1,2})\/(\d{1,2})\b(?!\s*(?:kgs?|g|gms?|l|ltrs?|lit(?:er|re)s?|dozen)\b)/gi, (m, d, mo) => { const got = make(0, Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(new RegExp('(?:\\bon\\s+)?\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?' + mon + '\\b(?:,?\\s+(20\\d\\d)\\b)?', 'gi'), word)
    .replace(new RegExp('(?:\\bon\\s+)?\\b' + mon + '\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![.,]\\d)(?:,?\\s+(20\\d\\d)\\b)?', 'gi'), (m, name, d, y) => word(m, d, name, y))
    .replace(/\b(?:day before yesterday|parso|parson)\b/gi, () => mark(addDays_(today, -2)))
    .replace(/\b(?:yesterday(?:['’]s)?|kal)\b/gi, () => mark(addDays_(today, -1)))
    .replace(/\b(?:today(?:['’]s)?|aaj)\b/gi, () => mark(today))
    .replace(/\b(?:on\s+)?(last\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/gi, (m, last, name) => {
      const back = (new Date(now).getUTCDay() - week.indexOf(name.toLowerCase()) + 7) % 7;
      return mark(addDays_(today, -(back || (last ? 7 : 0))));
    });
}
return { CATLIST, OWN, BIG, SMALL, MON, MONTH, use(cats) { S = { cats }; readCats_(); }, isBill(c) { return FIXED.indexOf(c) >= 0; },
  inr_, short_, nice_, round100_, money_, dayLabel_, monthName_, shift_, daysIn_, sum_, group_, running_, addDays_, realDate_, plain_, itemKey_, memory_, pickCat_, wordCat_, nearCat_, oneOff_, matchCat_, repeat_, parseText_, takePayer_, between_, parseLine_, refund_, income_, findDates_ };
})();
