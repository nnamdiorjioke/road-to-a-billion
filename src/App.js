import { useState, useEffect, useRef } from "react";

// ─── PORTFOLIO COLOR ──────────────────────────────────────────────────────────
function pColor(v) {
  if (!isFinite(v) || v < 1e5) return "#ff4444";
  if (v < 1_000_000)            return "#ff8c00";
  if (v < 100_000_000)          return "#00ff64";
  if (v < 1_000_000_000)        return "#44ddff";
  return "#ffd700";
}

// ─── TIERS ────────────────────────────────────────────────────────────────────
const TIERS = [
  { min:1e9,    badge:"BILLIONAIRE",        label:"ELITE VC",          emoji:"💰", color:"#ffd700", desc:"Generational wealth. One in a hundred.",              ref:"Sequoia Capital energy. You actually get it." },
  { min:1e8,    badge:"CENTIMILLIONAIRE",   label:"GREAT VC",          emoji:"📈", color:"#44ddff", desc:"Most people never see numbers like this.",            ref:"Ray Dalio energy. Principles and profits." },
  { min:1e6,    badge:"MILLIONAIRE",        label:"GOOD VC",           emoji:"🤑", color:"#00ff64", desc:"Seven figures. You made real money.",                 ref:"Peter Lynch vibes — patient, smart, profitable." },
  { min:1e5,    badge:"STILL IN THE GAME",  label:"OKAY VC",           emoji:"😅", color:"#ff8c00", desc:"You held on, but didn't move the needle.",            ref:"Jim Cramer on a good day. Mediocre returns." },
  { min:-Infinity, badge:"LIQUIDATED",      label:"COULDN'T AFFORD IT",emoji:"💸", color:"#ff4444", desc:"Lost so much you can't afford your own investments.", ref:"Even Michael Burry has rough years. Dust yourself off." },
];
function getTier(v) {
  if (!isFinite(v) || v < 1e5) return TIERS[4];
  return TIERS.find(t => v >= t.min) || TIERS[4];
}

// ─── ERA POOLS ────────────────────────────────────────────────────────────────
// bullish: true = green era, false = red era
// Each company has: known (bool) — controls rarity of big names appearing
// historicalMult: the realistic return multiple for THIS era specifically
// shortMult: what a short pays if correct (company tanks in this era)

const ERA_POOLS = {
  "Dot-com Boom": {
    years:"1998–2000", modifier:2.1, bullish:true, color:"#ffd700",
    desc:"Anything .com gets a billion dollar check",
    sentiment:"BULL MARKET",
    companies:[
      { name:"Amazon",    emoji:"📦", stage:"Series D", year:1997, known:true,  risk:"MEDIUM",  story:"Online bookstore. Bezos says it'll be everything store. Wall St laughs.",          historicalMult:{ base:8,  variance:6  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Survived the crash. Now $2T. Largest retailer on earth.",          outcome_down:"Rough patch post-crash but survived. Long-term win." },
      { name:"Google",    emoji:"🔍", stage:"Series A", year:1999, known:true,  risk:"LOW",     story:"Two Stanford PhD students build a better search engine in a garage.",              historicalMult:{ base:12, variance:8  }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"IPO 2004 at $23B. Now the most-used product on earth.",           outcome_down:"Slower than expected early on but recovered massively." },
      { name:"PayPal",    emoji:"💸", stage:"Series B", year:1999, known:true,  risk:"MEDIUM",  story:"Digital payments for eBay sellers. The mafia that built Silicon Valley.",          historicalMult:{ base:5,  variance:4  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"eBay acquired for $1.5B. Now $65B standalone.",                    outcome_down:"Acquisition diluted early returns but still positive." },
      { name:"Salesforce",emoji:"☁️", stage:"Seed",    year:1999, known:true,  risk:"LOW",     story:"Marc Benioff says software should be a service, not a disc you install.",          historicalMult:{ base:10, variance:7  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2004. Created the SaaS category. Now $220B.",                  outcome_down:"Early traction was slow but the category won." },
      { name:"Pets.com",  emoji:"🐾", stage:"Series B", year:1999, known:true,  risk:"EXTREME", story:"Selling pet food online. Famous sock puppet mascot. IPO raises $82M.",            historicalMult:{ base:0.02,variance:0.03},shortMult:6,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Somehow survived briefly but shut down Nov 2000.",                 outcome_down:"IPO Feb 2000. Shut down Nov 2000. Icon of the crash." },
      { name:"Webvan",    emoji:"🛒", stage:"Series C", year:1999, known:false, risk:"EXTREME", story:"Online grocery delivery. Raises $375M in IPO. Builds warehouses everywhere.",     historicalMult:{ base:0.01,variance:0.02},shortMult:7,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Briefly alive but burned through everything.",                     outcome_down:"Spent $1B on infrastructure nobody used. Bankruptcy 2001." },
      { name:"Kozmo.com", emoji:"🛵", stage:"Series B", year:1999, known:false, risk:"EXTREME", story:"One-hour delivery of anything in NYC. Raised $280M. Feels like the future.",      historicalMult:{ base:0.02,variance:0.03},shortMult:6,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Delivered briefly before imploding.",                              outcome_down:"Delivering $2 items for free was never a business model." },
      { name:"Akamai",    emoji:"🌐", stage:"Series B", year:1999, known:false, risk:"MEDIUM",  story:"Content delivery network. Every website needs it. Not flashy, just useful.",      historicalMult:{ base:4,  variance:5  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Survived the crash. Still powering the internet. Now $18B.",       outcome_down:"Took years to recover post-crash but survived." },
      { name:"eToys",     emoji:"🧸", stage:"Series C", year:1999, known:false, risk:"EXTREME", story:"Toys online. IPO raises $191M. Beats Toys R Us in market cap at peak.",           historicalMult:{ base:0.02,variance:0.03},shortMult:7,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Brief moon then crash.",                                           outcome_down:"Bankruptcy 2001. Amazon's toy section destroyed them." },
      { name:"Napster",      emoji:"🎵", stage:"Seed",     year:1999, known:true,  risk:"EXTREME", story:"Free music file sharing. 80M users in 2 years. Every record label is suing them.",    historicalMult:{base:0.0,variance:0.0},  shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Shut down by courts 2001. Changed music forever but made zero dollars.",       outcome_down:"Lawsuits killed it. Metallica and Dr. Dre led the charge." },
      { name:"Excite@Home",  emoji:"📡", stage:"Series D", year:1999, known:false, risk:"EXTREME", story:"Broadband internet startup. AT&T backs them. 4M subscribers at peak.",              historicalMult:{base:0.02,variance:0.03},shortMult:7,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Filed bankruptcy Sept 2001. AT&T had to rescue 4M subscribers overnight.",    outcome_down:"Filed bankruptcy Sept 2001. One of the largest dot-com collapses." },
      { name:"Ariba",        emoji:"🏭", stage:"Series C", year:1999, known:false, risk:"HIGH",    story:"B2B e-commerce software. Boring name. Stock goes up 900% in 1999.",                historicalMult:{base:1.5,variance:3},    shortMult:2,  verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"Survived the crash. SAP acquired for $4.3B in 2012.",                         outcome_down:"Stock fell 95% post-crash but company survived long-term." },
      { name:"Drugstore.com",emoji:"💊", stage:"Series B", year:1999, known:false, risk:"EXTREME", story:"Selling pharmaceuticals online. Jeff Bezos invests. Seems like the future.",        historicalMult:{base:0.02,variance:0.03},shortMult:7,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Walgreens acquired the remains for $429M in 2011. Mostly a write-off.",       outcome_down:"Stock fell from $67 to under $1. Walgreens eventually bought the ruins." },
    ]
  },

  "Post-Crash Graveyard": {
    years:"2001–2003", yearLabel:"2001–2003", modifier:0.35, bullish:false, color:"#ff4444",
    desc:"VCs gone. Only the real ones survive",
    sentiment:"BEAR MARKET",
    companies:[
      { name:"LinkedIn",    emoji:"💼", stage:"Seed",     year:2003, known:true,  risk:"MEDIUM",  story:"Professional network. Hard to raise money. Only $4.7M found.",                   historicalMult:{ base:5,  variance:6  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Microsoft acquired for $26B in 2016.",                             outcome_down:"Slow early growth. Hard era to launch in." },
      { name:"Salesforce",  emoji:"☁️", stage:"Series B", year:2001, known:true,  risk:"MEDIUM",  story:"SaaS in the middle of the dot-com crash. Everyone says the market is dead.",      historicalMult:{ base:7,  variance:5  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2004. Created the SaaS category. Now $220B.",                  outcome_down:"Survived but growth was slow in this era." },
      { name:"Skype",       emoji:"📞", stage:"Seed",     year:2003, known:true,  risk:"MEDIUM",  story:"Free internet calls when phone bills are still huge. Raises $8.5M.",              historicalMult:{ base:6,  variance:5  }, shortMult:0.25,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"eBay acquired for $2.6B. Then Microsoft for $8.5B.",               outcome_down:"Took a while to gain traction in this tough era." },
      { name:"MySpace",     emoji:"🎸", stage:"Seed",     year:2003, known:true,  risk:"HIGH",    story:"Social network for music fans. First real social media in the US.",               historicalMult:{ base:3,  variance:8  }, shortMult:0.4, verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"News Corp bought for $580M. Then Facebook happened.",              outcome_down:"Facebook destroyed it. Sold for $35M eventually." },
      { name:"WordPress",   emoji:"📝", stage:"Seed",     year:2003, known:false, risk:"LOW",     story:"Open source blogging platform. Free. Anyone can make a website.",                 historicalMult:{ base:8,  variance:4  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Powers 43% of the entire internet. Still growing.",                outcome_down:"Growth was slow but steady." },
      { name:"Friendster",  emoji:"👥", stage:"Series A", year:2002, known:false, risk:"HIGH",    story:"The original social network. Google offers $30M to buy it. They say no.",         historicalMult:{ base:0.3,variance:0.4 }, shortMult:3,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Turned down Google. Facebook came. Shut down 2011.",               outcome_down:"Rejected Google's $30M offer. Never recovered." },
      { name:"Overture",    emoji:"🔎", stage:"Series B", year:2001, known:false, risk:"MEDIUM",  story:"Pay-per-click ads. The model Google will copy and dominate.",                     historicalMult:{ base:3,  variance:3  }, shortMult:0.4, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Yahoo acquired for $1.63B in 2003.",                               outcome_down:"Google's ad model beat them despite the acquisition." },
      { name:"Shutterstock",emoji:"📸", stage:"Seed",     year:2003, known:false, risk:"LOW",     story:"Stock photos online for $49/month. Photographers hate it.",                       historicalMult:{ base:6,  variance:4  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2012. Now $3.5B. Changed how media buys images.",              outcome_down:"Grew slowly but steadily through the tough era." },
      { name:"Craigslist",    emoji:"📋", stage:"Seed",     year:2002, known:true,  risk:"LOW",     story:"Free classified ads online. Craig Newmark never wanted it to be big. No ads, no VC.", historicalMult:{base:6,variance:3},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Still private. Made billions for newspapers it destroyed. Craig is fine.",     outcome_down:"Growth slower than expected but still dominant." },
      { name:"Basecamp",      emoji:"🗂️", stage:"Seed",    year:2003, known:false, risk:"LOW",     story:"Project management software. Jason Fried builds it for his own agency. Bootstrapped.", historicalMult:{base:5,variance:3},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Profitable from day one. Still independent. No VC, no IPO. $100M+ ARR.",      outcome_down:"Grew slowly but steadily. Never the excitement VCs wanted." },
      { name:"Netflix",       emoji:"🎬", stage:"Post-IPO",year:2002, known:true,  risk:"HIGH",    story:"DVD by mail. Blockbuster laughs at them. Stock at $1 after dot-com crash.",          historicalMult:{base:14,variance:6},  shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Survived. Then streaming. Now $250B. Destroyed Blockbuster.",             outcome_down:"Rough patch but eventually dominated entertainment." },
      { name:"Photobucket",   emoji:"📷", stage:"Seed",     year:2003, known:false, risk:"HIGH",    story:"Photo hosting site. MySpace users love it for embedding photos in profiles.",         historicalMult:{base:0.3,variance:0.4},shortMult:3,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Fox acquired for $250M. Then slowly died as Facebook rose.",                   outcome_down:"Died when social media moved on. Started charging users to see their photos." },
      { name:"Vonage",        emoji:"📞", stage:"Series B", year:2003, known:false, risk:"MEDIUM",  story:"Voice calls over internet. Disrupting telecom with cheap unlimited calling.",         historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"IPO 2006. Ericsson acquired for $6.2B in 2022.",                               outcome_down:"Never found its footing against Skype. Grew slowly." },
    ]
  },

  "Web 2.0 Rise": {
    years:"2004–2007", yearLabel:"2004–2007", modifier:1.5, bullish:true, color:"#44ff88",
    desc:"Social, mobile, cloud all clicking at once",
    sentiment:"BULL MARKET",
    companies:[
      { name:"Facebook",  emoji:"👤", stage:"Series A", year:2004, known:true,  risk:"HIGH",    story:"Harvard dorm room. Social network for college students only. Seems like a toy.",  historicalMult:{ base:15, variance:10 }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"IPO 2012 at $100B. Now $1.4T. Changed civilization.",           outcome_down:"Rough patch early but recovered massively." },
      { name:"YouTube",   emoji:"🎥", stage:"Series A", year:2005, known:true,  risk:"MEDIUM",  story:"Upload and share videos online. Bandwidth is expensive but nobody cares.",        historicalMult:{ base:12, variance:6  }, shortMult:0.1, verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Google acquired for $1.65B in 2006. Now worth $300B+.",         outcome_down:"Acquisition value was lower than expected but still won." },
      { name:"Twitter",   emoji:"🐦", stage:"Seed",     year:2006, known:true,  risk:"HIGH",    story:"What are you doing? 140 characters. Everyone says it's pointless.",               historicalMult:{ base:6,  variance:8  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Musk acquired for $44B in 2022. Became X.",                        outcome_down:"Growth was inconsistent. Never found a business model." },
      { name:"Shopify",   emoji:"🛒", stage:"Seed",     year:2006, known:true,  risk:"LOW",     story:"Snowboard shop owner builds his own e-commerce software. Sells the software.",    historicalMult:{ base:14, variance:8  }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"IPO 2015. Now $100B. Powers millions of online stores.",          outcome_down:"Took longer than expected but eventually dominated." },
      { name:"Spotify",   emoji:"🎵", stage:"Seed",     year:2006, known:true,  risk:"MEDIUM",  story:"Swedish startup wants to kill piracy by making music cheap. Labels hate it.",     historicalMult:{ base:9,  variance:6  }, shortMult:0.15,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Direct listing 2018. Dominates music streaming. Now $60B.",        outcome_down:"Label negotiations hurt early growth." },
      { name:"Dropbox",   emoji:"📁", stage:"Seed",     year:2007, known:false, risk:"LOW",     story:"Store your files in the cloud. Access anywhere. Steve Jobs tries to buy them.",   historicalMult:{ base:7,  variance:4  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2018 at $9.2B. Profitable. Steady.",                           outcome_down:"Google Drive undercut them but they survived." },
      { name:"Yelp",      emoji:"⭐", stage:"Series A", year:2004, known:false, risk:"MEDIUM",  story:"Local business reviews online. People love writing them. Restaurants hate them.", historicalMult:{ base:4,  variance:5  }, shortMult:0.4, verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"IPO 2012. Survived but Google reviews slowly hurt it.",            outcome_down:"Google reviews eventually made Yelp largely irrelevant." },
      { name:"Tumblr",    emoji:"🌀", stage:"Seed",     year:2007, known:false, risk:"HIGH",    story:"Microblogging platform. Teens and artists love it. Raises $750K.",                historicalMult:{ base:2,  variance:8  }, shortMult:1,   verdict_up:"📉 MIXED",    verdict_down:"💀 TRAP",    outcome_up:"Yahoo bought for $1.1B in 2013. Sold for $3M in 2019.",           outcome_down:"Yahoo overpaid massively. Investors who stayed got nothing." },
      { name:"Box",       emoji:"📦", stage:"Seed",     year:2005, known:false, risk:"LOW",     story:"Cloud storage for businesses. College sophomore builds it as a class project.",   historicalMult:{ base:5,  variance:3  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2015. Enterprise cloud storage leader. Now $4B.",              outcome_down:"Slow growth but eventually found its niche." },
      { name:"Hulu",      emoji:"📺", stage:"Series A", year:2007, known:false, risk:"MEDIUM",  story:"TV network joint venture to stream shows legally online.",                        historicalMult:{ base:5,  variance:4  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Disney owns majority. Valued at $28B. Streaming wars raging.",     outcome_down:"Never quite found its identity. Disney saved it." },
      { name:"Digg",          emoji:"🔺", stage:"Seed",     year:2004, known:false, risk:"HIGH",    story:"Social news voting. Reddit before Reddit. Raises $28.7M. Front page traffic is huge.", historicalMult:{base:0.1,variance:0.2},shortMult:4,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Washington Post acquired for $500K in 2012. From $164M valuation to $500K.",   outcome_down:"Algorithm change in 2010 killed the community. Reddit won." },
      { name:"Flickr",        emoji:"📸", stage:"Seed",     year:2004, known:false, risk:"MEDIUM",  story:"Photo sharing site. Beloved by photographers. Yahoo acquires for $35M.",             historicalMult:{base:1.5,variance:2}, shortMult:1.5, verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"Yahoo neglected it. Instagram killed it. SmugMug bought for $60M in 2018.",    outcome_down:"Yahoo killed it through neglect. Instagram took everything." },
      { name:"Last.fm",       emoji:"🎧", stage:"Series A", year:2005, known:false, risk:"LOW",     story:"Music social network. Tracks what you listen to and recommends artists.",            historicalMult:{base:4,variance:2},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"CBS acquired for $280M in 2007. Solid return for early investors.",            outcome_down:"CBS never developed it properly. Slowly faded." },
      { name:"Ning",          emoji:"🌐", stage:"Series B", year:2005, known:false, risk:"HIGH",    story:"Create your own social network. Marc Andreessen's startup. Raises $104M.",           historicalMult:{base:0.3,variance:0.4},shortMult:3,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Sold to Mode Media for undisclosed amount. Shadow of its former self.",        outcome_down:"Facebook made private social networks irrelevant. Never returned VC money." },
      { name:"Pandora",       emoji:"📻", stage:"Series B", year:2005, known:true,  risk:"MEDIUM",  story:"Music streaming based on the Music Genome Project. Personalized radio.",             historicalMult:{base:3,variance:3},   shortMult:0.5, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"IPO 2011 → $2.6B. SiriusXM acquired for $3.5B in 2018.",                      outcome_down:"Spotify killed growth. Licensing costs crushed margins." },
    ]
  },

  "iPhone Era": {
    years:"2008–2011", yearLabel:"2008–2011", modifier:1.3, bullish:true, color:"#44ddff",
    desc:"Mobile changes the entire investment thesis",
    sentiment:"BULL MARKET",
    companies:[
      { name:"Airbnb",    emoji:"🏠", stage:"YC Seed",  year:2009, known:true,  risk:"HIGH",    story:"YC gives $20K for 6% stake. Rent air mattresses in your apartment.",              historicalMult:{ base:12, variance:10 }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO Dec 2020 → $100B first day. Now $85B+.",                       outcome_down:"COVID almost killed them. Near-death experience." },
      { name:"Uber",      emoji:"🚗", stage:"Seed",     year:2010, known:true,  risk:"HIGH",    story:"Two guys want to tap a button and get a ride. Cabs say it'll never work.",         historicalMult:{ base:14, variance:10 }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2019 → $80B. Now $150B+. Redefined transportation.",           outcome_down:"Burns billions but eventually profitable." },
      { name:"Instagram", emoji:"📸", stage:"Seed",     year:2010, known:true,  risk:"MEDIUM",  story:"Photo filters for iPhone. 13 employees, zero revenue. Raises $7M.",              historicalMult:{ base:20, variance:8  }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Facebook acquired for $1B with 0 revenue. Now worth $100B+.",    outcome_down:"Acquisition value was lower than expected." },
      { name:"Square",    emoji:"🟦", stage:"Series A", year:2009, known:true,  risk:"MEDIUM",  story:"Tiny card reader that plugs into your iPhone. Jack Dorsey's second company.",      historicalMult:{ base:8,  variance:5  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2015. Now Block. $45B. Changed small business payments.",      outcome_down:"Competition from PayPal and banks hurt margins." },
      { name:"WhatsApp",  emoji:"💬", stage:"Series A", year:2009, known:true,  risk:"LOW",     story:"Free texts over internet. Two ex-Yahoo engineers rejected by Facebook for jobs.",  historicalMult:{ base:15, variance:5  }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Facebook acquired for $19B in 2014. 2B+ users globally.",          outcome_down:"Acquisition was lower than peak valuation projections." },
      { name:"Stripe",    emoji:"💳", stage:"Seed",     year:2011, known:true,  risk:"LOW",     story:"Two Irish brothers making internet payments not terrible.",                        historicalMult:{ base:14, variance:6  }, shortMult:0.05,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Still private. $65B valuation. Powers millions of businesses.",    outcome_down:"Growth slower than expected in early years." },
      { name:"Snapchat",  emoji:"👻", stage:"Seed",     year:2011, known:false, risk:"HIGH",    story:"Disappearing photos for teens. Stanford dorm room. Seems pointless.",             historicalMult:{ base:5,  variance:8  }, shortMult:0.4, verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"Turned down $3B from Facebook. IPO at $29B. Now $18B.",           outcome_down:"TikTok destroyed their growth story." },
      { name:"Pinterest", emoji:"📌", stage:"Series A", year:2010, known:false, risk:"MEDIUM",  story:"Visual bookmarking. Women love it. VCs think it's a toy.",                       historicalMult:{ base:6,  variance:4  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2019 at $13B. Now $20B. 450M+ monthly users.",                outcome_down:"Growth plateaued. Never became as big as hoped." },
      { name:"Kickstarter",emoji:"🎨",stage:"Seed",    year:2009, known:false, risk:"LOW",     story:"Crowdfunding for creative projects. People fund things before they exist.",         historicalMult:{ base:4,  variance:3  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Still private and profitable. Chose mission over growth.",         outcome_down:"Intentionally stayed small. Returns modest." },
      { name:"Foursquare",    emoji:"📍", stage:"Seed",     year:2009, known:false, risk:"HIGH",    story:"Check in to places on your phone. Gets location data before anyone else.",          historicalMult:{base:1,variance:2},   shortMult:1.5, verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"Pivoted to location data. Now $1.3B selling data to enterprises.",             outcome_down:"Consumer app died. Enterprise pivot saved them barely." },
      { name:"Groupon",       emoji:"✂️", stage:"Series B", year:2009, known:true,  risk:"HIGH",    story:"Daily deals site exploding. Grows faster than any company in history at the time.",  historicalMult:{base:0.5,variance:0.5},shortMult:4,  verdict_up:"📉 TRAP",      verdict_down:"📉 TRAP",   outcome_up:"Turned down Google's $6B. IPO'd at $13B. Now $400M. Massive trap.",            outcome_down:"Turned down Google's $6B. IPO'd at $13B. Now $400M. Classic trap." },
      { name:"Path",          emoji:"🛤️", stage:"Series A", year:2010, known:false, risk:"HIGH",    story:"Private social network. Only 50 friends. Beautiful design. Everyone in Silicon Valley loves it.", historicalMult:{base:0.1,variance:0.2},shortMult:4, verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",   outcome_up:"Sold to Kakao for $12M in 2015. From $500M valuation to $12M.",               outcome_down:"Facebook's network effect killed it. Never found mainstream traction." },
      { name:"Evernote",      emoji:"📓", stage:"Series B", year:2010, known:false, risk:"MEDIUM",  story:"Note-taking app that syncs everywhere. Power users obsess over it.",                 historicalMult:{base:1,variance:1.5}, shortMult:1.5, verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"Still alive at $1B. Bending Spoons acquired. Survived despite everything.",    outcome_down:"Never monetized well. Lost to Notion and Apple Notes." },
      { name:"Bump",          emoji:"👊", stage:"Series A", year:2009, known:false, risk:"HIGH",    story:"Bump two phones together to share contacts. Goes viral instantly.",                   historicalMult:{base:0.2,variance:0.3},shortMult:4,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Google acquired for ~$30M in 2013. Shut it down immediately.",                 outcome_down:"Google acquired and immediately shut it down. Acqui-hire." },
    ]
  },

  "YC Golden Age": {
    years:"2010–2014", yearLabel:"2010–2014", modifier:1.6, bullish:true, color:"#44ff88",
    desc:"Seed funding democratized. Anyone can pitch.",
    sentiment:"BULL MARKET",
    companies:[
      { name:"Slack",       emoji:"💬", stage:"Series A", year:2013, known:true,  risk:"LOW",     story:"Started as an internal tool for a failed gaming company. The tool was pure gold.",  historicalMult:{ base:10, variance:5  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Salesforce acquired for $27.7B. Changed how offices communicate.",  outcome_down:"Teams by Microsoft hurt growth eventually." },
      { name:"DoorDash",    emoji:"🍕", stage:"Series A", year:2014, known:true,  risk:"MEDIUM",  story:"Four Stanford students delivering food from restaurants that don't deliver.",        historicalMult:{ base:9,  variance:6  }, shortMult:0.15,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO Dec 2020 → $39B. Dominated food delivery.",                    outcome_down:"Competition from Uber Eats made profitability hard." },
      { name:"Theranos",    emoji:"🩸", stage:"Series C", year:2013, known:true,  risk:"EXTREME", story:"19yr old dropout claims one blood drop runs 200+ lab tests. Walgreens bites.",      historicalMult:{ base:0.0,variance:0.0 }, shortMult:10, verdict_up:"💀 FRAUD",    verdict_down:"💀 FRAUD",   outcome_up:"Complete fraud. Holmes convicted. $9B → $0.",                      outcome_down:"Complete fraud. Holmes convicted. $9B → $0." },
      { name:"Coinbase",    emoji:"🪙", stage:"Series B", year:2014, known:true,  risk:"HIGH",    story:"Simple UI for buying Bitcoin. Everyone calls it a fad.",                           historicalMult:{ base:8,  variance:8  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Direct listing 2021 → $86B. Survives crypto winter.",              outcome_down:"Crypto crashes hurt badly but they survived." },
      { name:"Groupon",     emoji:"✂️", stage:"Series D", year:2010, known:true,  risk:"HIGH",    story:"Daily deals site exploding. Google offers $6B to buy them. They say no.",           historicalMult:{ base:0.5,variance:0.4 }, shortMult:4,  verdict_up:"📉 TRAP",     verdict_down:"📉 TRAP",    outcome_up:"Turned down Google's $6B. Now $400M. Massive trap.",               outcome_down:"Turned down Google's $6B. Now $400M. Classic trap." },
      { name:"Canva",       emoji:"🖼️", stage:"Series A",year:2014, known:false, risk:"LOW",     story:"Non-designers making graphics. Everyone tells them Photoshop already exists.",      historicalMult:{ base:10, variance:5  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Profitable. $26B valuation. 150M+ monthly users.",                 outcome_down:"Slower growth than expected but still strong." },
      { name:"Datadog",     emoji:"🐕", stage:"Series B", year:2014, known:false, risk:"LOW",     story:"Cloud monitoring platform. Developers need it but it sounds incredibly boring.",    historicalMult:{ base:9,  variance:4  }, shortMult:0.1, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2019 → $7B. Essential cloud infrastructure. Now $40B.",        outcome_down:"Competition from AWS slowed growth." },
      { name:"Jawbone",     emoji:"📿", stage:"Series F", year:2014, known:false, risk:"HIGH",    story:"Fitness trackers and bluetooth speakers. Raised $900M+.",                          historicalMult:{ base:0.05,variance:0.05},shortMult:6,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Lasted a bit longer but died eventually.",                         outcome_down:"Liquidation 2017. Apple Watch destroyed them." },
      { name:"Zenefits",    emoji:"🗂️", stage:"Series B",year:2014, known:false, risk:"EXTREME", story:"HR software giving away compliance tools for free to lock in customers.",           historicalMult:{ base:0.05,variance:0.05},shortMult:7,  verdict_up:"📉 MIXED",    verdict_down:"💀 DEAD",    outcome_up:"Briefly recovered before dying.",                                  outcome_down:"CEO misconduct. Licensing violations. Sold for scraps." },
      { name:"Plastc",      emoji:"🃏", stage:"Seed",     year:2014, known:false, risk:"HIGH",    story:"One card to replace all your cards. Took $9M in consumer pre-orders.",             historicalMult:{ base:0.0,variance:0.0 }, shortMult:8,  verdict_up:"💀 SCAM",     verdict_down:"💀 SCAM",    outcome_up:"Bankruptcy 2017. Never shipped a card. No refunds.",               outcome_down:"Bankruptcy 2017. Never shipped a card. No refunds." },
      { name:"Twitch",        emoji:"🎮", stage:"Series C", year:2012, known:true,  risk:"MEDIUM",  story:"Live streaming for gamers. Spun out of Justin.tv. Nobody thinks gaming streaming is big.", historicalMult:{base:10,variance:5},  shortMult:0.1, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Amazon acquired for $970M in 2014. Now worth $15B+. Gaming is everything.",    outcome_down:"Growth slower than expected. Amazon acquisition was still a win." },
      { name:"Warby Parker",  emoji:"👓", stage:"Series B", year:2012, known:false, risk:"LOW",     story:"Designer eyeglasses online for $95. The DTC model before DTC was a thing.",          historicalMult:{base:4,variance:3},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"IPO 2021 → $6B. Proved DTC model works. Now $1.5B.",                           outcome_down:"Post-IPO decline hurt. Competition from Zenni and others." },
      { name:"Oscar Health",  emoji:"🏥", stage:"Series A", year:2013, known:false, risk:"HIGH",    story:"Tech-first health insurance startup. Mario Schlosser and Josh Kushner co-found.",    historicalMult:{base:2,variance:3},   shortMult:1,   verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"IPO 2021 → $7.7B. Profitable in 2023. Slowly winning.",                       outcome_down:"Burned billions before profitability. Very rough ride." },
      { name:"Dollar Shave Club",emoji:"🪒",stage:"Seed",  year:2012, known:true,  risk:"LOW",     story:"$1/month razor delivery. Viral YouTube video gets 12M views in 48 hours.",          historicalMult:{base:8,variance:3},   shortMult:0.1, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Unilever acquired for $1B in 2016. 5 years old. Best DTC exit ever at the time.",outcome_down:"Unilever acquisition was lower than projected peak valuation." },
      { name:"Clinkle",       emoji:"💳", stage:"Seed",     year:2013, known:false, risk:"EXTREME", story:"Stanford student raises $25M before launching anything. No product. Just hype.",     historicalMult:{base:0.0,variance:0.0},shortMult:9,  verdict_up:"💀 DEAD",      verdict_down:"💀 DEAD",   outcome_up:"Never launched. CEO fired by board. $25M gone. Definition of pre-product hype.",outcome_down:"Never launched a product. All $25M wasted. CEO publicly fired." },
    ]
  },

  "SoftBank Vision Fund": {
    years:"2017–2019", yearLabel:"2017–2019", modifier:1.8, bullish:true, color:"#ff88ff",
    desc:"Unlimited capital, zero discipline",
    sentiment:"FROTHY MARKET",
    companies:[
      { name:"WeWork",    emoji:"🏢", stage:"Series D",  year:2016, known:true,  risk:"EXTREME", story:"Co-working spaces valued like a tech company. SoftBank pours in $18B.",            historicalMult:{ base:0.02,variance:0.03},shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"IPO failed. $47B → near zero. Bankruptcy 2023.",                  outcome_down:"$47B → near zero. Bankruptcy 2023. SoftBank lost billions." },
      { name:"Uber",      emoji:"🚗", stage:"Series G",  year:2017, known:true,  risk:"HIGH",    story:"SoftBank leads $7.7B round. Uber losing billions per year. Nobody cares.",          historicalMult:{ base:4,  variance:4  }, shortMult:0.4, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO 2019. Despite losses, now $150B. Transport is changed forever.", outcome_down:"Burns billions. Eventually profitable but painful." },
      { name:"Slack",     emoji:"💬", stage:"Series H",  year:2018, known:true,  risk:"LOW",     story:"Workplace messaging app every company uses. Growing 50% year over year.",           historicalMult:{ base:5,  variance:3  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Salesforce acquired for $27.7B in 2021.",                          outcome_down:"Microsoft Teams hurt them but Salesforce saved them." },
      { name:"Peloton",   emoji:"🚴", stage:"Series F",  year:2019, known:true,  risk:"HIGH",    story:"Premium stationary bike with a screen. COVID makes everyone buy one.",              historicalMult:{ base:0.3,variance:0.4 }, shortMult:4,  verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"COVID briefly pumped it. Then crashed 95%.",                       outcome_down:"COVID boom then bust. CEO fired. Down 95% from peak." },
      { name:"Katerra",   emoji:"🧱", stage:"Series C",  year:2018, known:false, risk:"EXTREME", story:"SoftBank-backed startup claiming to disrupt construction with prefab tech.",        historicalMult:{ base:0.01,variance:0.01},shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Burned $2B+. Bankruptcy 2021.",                                     outcome_down:"Burned $2B+. Bankruptcy 2021. WeWork of construction." },
      { name:"OYO",       emoji:"🏨", stage:"Series E",  year:2018, known:false, risk:"EXTREME", story:"Indian hotel aggregator. Grows to 43 countries in 2 years. SoftBank loves it.",   historicalMult:{ base:0.1,variance:0.2 }, shortMult:5,  verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"Survived with massive layoffs.",                                    outcome_down:"Laid off 25,000 employees. Valuation crashed 76%." },
      { name:"HashiCorp", emoji:"🔐", stage:"Series B",  year:2017, known:false, risk:"LOW",     story:"Tools for automating cloud infrastructure. Only engineers know it exists.",          historicalMult:{ base:8,  variance:4  }, shortMult:0.15,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IBM acquired for $6.4B in 2024.",                                  outcome_down:"Slower growth than expected but IBM acquired eventually." },
      { name:"Bird",      emoji:"🛴", stage:"Series B",  year:2018, known:false, risk:"EXTREME", story:"Electric scooter rental. Became unicorn in 5 months. Fastest ever.",               historicalMult:{ base:0.02,variance:0.03},shortMult:8,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Filed bankruptcy Nov 2023.",                                        outcome_down:"Filed bankruptcy Nov 2023. Scooters still on every corner." },
      { name:"Quibi",     emoji:"📱", stage:"Series A",  year:2019, known:false, risk:"EXTREME", story:"Short-form streaming for mobile. Katzenberg raises $1.75B before launch.",         historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Shut down after 6 months. $1.75B gone.",                           outcome_down:"Shut down after 6 months. $1.75B gone. No audience." },
      { name:"Lyft",      emoji:"🩷", stage:"Series I",  year:2018, known:false, risk:"HIGH",    story:"Uber's kinder competitor. Pink mustaches. SoftBank declines to invest.",           historicalMult:{ base:1.2,variance:1.5 }, shortMult:2,  verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"IPO 2019. Never profitable. Stuck at $6B.",                        outcome_down:"IPO 2019. Never profitable. Stuck at $6B." },
      { name:"Didi",          emoji:"🚕", stage:"Series F", year:2017, known:false, risk:"EXTREME", story:"China's Uber. SoftBank bets $5B. 550M users. Bought Uber China operations.",        historicalMult:{base:0.1,variance:0.2},shortMult:5,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"IPO raised $4.4B then China regulators immediately delisted it. Brutal.",     outcome_down:"China's crackdown obliterated it. $68B valuation to $3B overnight." },
      { name:"Zume Pizza",    emoji:"🍕", stage:"Series B", year:2018, known:false, risk:"EXTREME", story:"Pizza made by robots in a truck. SoftBank invests $375M. Future of food delivery.",  historicalMult:{base:0.0,variance:0.0},shortMult:9,  verdict_up:"💀 DEAD",      verdict_down:"💀 DEAD",   outcome_up:"Pivoted to packaging. Then shut down entirely. Robot pizza was not the future.", outcome_down:"Shut down 2020. Robot pizza trucks were never going to work." },
      { name:"Oyo",           emoji:"🏨", stage:"Series E", year:2018, known:false, risk:"EXTREME", story:"Indian hotel aggregator backed by SoftBank. Grows to 43 countries in 2 years.",     historicalMult:{base:0.1,variance:0.2},shortMult:5,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"Survived with massive layoffs. Now valued much lower.",                        outcome_down:"Laid off 25,000 employees. Valuation crashed 76% from peak." },
      { name:"Getaround",     emoji:"🚗", stage:"Series D", year:2019, known:false, risk:"EXTREME", story:"Peer-to-peer car sharing. Airbnb for cars. SoftBank leads $300M round.",            historicalMult:{base:0.05,variance:0.05},shortMult:7, verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",   outcome_up:"Filed bankruptcy 2024. Car sharing never reached critical mass.",              outcome_down:"Filed bankruptcy Jan 2024. $800M raised. Never profitable." },
      { name:"Compass",       emoji:"🏠", stage:"Series F", year:2019, known:false, risk:"HIGH",    story:"AI-powered real estate brokerage. SoftBank pours in $450M. Valuation hits $6.4B.",  historicalMult:{base:0.5,variance:0.5},shortMult:3,  verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"IPO 2021 → $7B. Barely profitable. Rising rates crushed real estate.",         outcome_down:"Rising interest rates killed the business model. Down 80% from IPO." },
    ]
  },

  "COVID Boom": {
    years:"2020–2021", yearLabel:"2020–2021", modifier:1.9, bullish:true, color:"#44ddff",
    desc:"Remote everything gets unlimited funding",
    sentiment:"BULL MARKET",
    companies:[
      { name:"Airbnb",    emoji:"🏠", stage:"Pre-IPO",   year:2020, known:true,  risk:"HIGH",    story:"COVID almost kills Airbnb. They cut 25% of staff. Then travel roars back.",         historicalMult:{ base:7,  variance:5  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO Dec 2020 → $100B first day. Now $85B.",                        outcome_down:"Recovery was slower than the IPO suggested." },
      { name:"DoorDash",  emoji:"🍕", stage:"Pre-IPO",   year:2020, known:true,  risk:"MEDIUM",  story:"Restaurants closed, delivery explodes. DoorDash raises $400M pre-IPO.",             historicalMult:{ base:5,  variance:4  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"IPO Dec 2020 → $39B. Dominated food delivery.",                    outcome_down:"Post-COVID, delivery demand softened significantly." },
      { name:"Robinhood", emoji:"📈", stage:"Series G",  year:2020, known:true,  risk:"HIGH",    story:"Commission-free trading. Stuck-at-home millennials open brokerage accounts.",       historicalMult:{ base:2,  variance:3  }, shortMult:1,   verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"IPO July 2021. GameStop chaos. Now $9B.",                          outcome_down:"GameStop debacle. Regulatory fines. Now $9B." },
      { name:"Rivian",    emoji:"🛻", stage:"Series F",  year:2020, known:true,  risk:"HIGH",    story:"Electric truck startup backed by Amazon and Ford. Going to eat Tesla's lunch.",      historicalMult:{ base:1.5,variance:2  }, shortMult:1.5, verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"IPO 2021 → $100B. Now $12B. Production hell.",                     outcome_down:"Production hell. Down 88% from peak. Still burning cash." },
      { name:"Clubhouse", emoji:"🎤", stage:"Series B",  year:2021, known:false, risk:"EXTREME", story:"Voice-only social network. Goes viral during COVID. Elon tweets about it.",         historicalMult:{ base:0.02,variance:0.03},shortMult:8,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Peaked Feb 2021. Twitter Spaces copied it. Dead by 2023.",         outcome_down:"Twitter Spaces killed it. Completely dead by 2023." },
      { name:"Hopin",     emoji:"🎪", stage:"Series C",  year:2021, known:false, risk:"EXTREME", story:"Virtual events platform. COVID makes it explode. $7.75B valuation in 18 months.",  historicalMult:{ base:0.01,variance:0.01},shortMult:9,  verdict_up:"💀 CRATERED", verdict_down:"💀 CRATERED",outcome_up:"Sold for $15M in 2023. From $7.75B to $15M.",                      outcome_down:"Sold for $15M in 2023. Lost 99% of its value." },
      { name:"Olive AI",  emoji:"🏥", stage:"Series H",  year:2021, known:false, risk:"EXTREME", story:"AI for hospital admin tasks. Raised $900M. Unicorn status.",                       historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Dissolved Dec 2023. Sold off parts. $900M gone.",                  outcome_down:"Dissolved Dec 2023. $900M gone." },
      { name:"Poshmark",  emoji:"👗", stage:"Pre-IPO",   year:2020, known:false, risk:"MEDIUM",  story:"Secondhand fashion marketplace. Home-bound people cleaning out closets.",           historicalMult:{ base:2,  variance:2  }, shortMult:1,   verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"IPO Jan 2021 → $3.5B. Naver acquired for $1.2B.",                  outcome_down:"Acquired at a fraction of IPO valuation." },
      { name:"Instacart", emoji:"🛒", stage:"Series F",  year:2020, known:false, risk:"MEDIUM",  story:"Grocery delivery. COVID makes it essential. Valuation triples in 3 months.",        historicalMult:{ base:2,  variance:2  }, shortMult:1,   verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"IPO 2023 → $10B. Down 75% from $39B peak.",                        outcome_down:"Post-COVID normalization crushed the valuation." },
      { name:"Zoom",          emoji:"📹", stage:"Post-IPO", year:2020, known:true,  risk:"MEDIUM",  story:"Video meetings nobody knew they needed. Overnight it's all anyone uses.",          historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"Stock up 500% in 2020. Then collapsed as offices reopened. Now $18B.",         outcome_down:"Post-COVID collapse erased all gains. Back to pre-COVID prices." },
      { name:"Peloton",       emoji:"🚴", stage:"Post-IPO", year:2020, known:true,  risk:"HIGH",    story:"Stationary bike with a screen. COVID makes everyone buy one. Stock triples.",       historicalMult:{base:0.3,variance:0.4},shortMult:4,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"COVID briefly pumped it. Then crashed 95% from peak.",                        outcome_down:"CEO fired. Recalled treadmills. Down 95% from peak. Cautionary tale." },
      { name:"Faire",         emoji:"🛍️", stage:"Series F", year:2020, known:false, risk:"MEDIUM",  story:"Wholesale marketplace for independent retailers. Raised $416M during COVID.",       historicalMult:{base:3,variance:3},   shortMult:0.5, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $12.4B. Still private. Dominant wholesale marketplace.",             outcome_down:"Growth slowed significantly post-COVID as retail normalized." },
      { name:"Brainly",       emoji:"🧠", stage:"Series E", year:2020, known:false, risk:"MEDIUM",  story:"Student homework help platform. COVID lockdowns send traffic through the roof.",     historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"Raised at $1B valuation. 350M+ users. Profitable in key markets.",             outcome_down:"Post-COVID school return hurt traffic significantly." },
      { name:"Gong",          emoji:"🔔", stage:"Series D", year:2020, known:false, risk:"LOW",     story:"AI records and analyzes sales calls. Every sales team wants it during remote work.", historicalMult:{base:4,variance:3},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $7.25B. Still private. Dominant revenue intelligence platform.",     outcome_down:"Growth slowed as companies tightened software budgets." },
    ]
  },

  "ZIRP Peak": {
    years:"2021", yearLabel:"2021", modifier:2.0, bullish:true, color:"#ffd700",
    desc:"Zero interest rates inflate every valuation",
    sentiment:"BUBBLE MARKET",
    companies:[
      { name:"FTX",       emoji:"🏦", stage:"Series B",  year:2021, known:true,  risk:"EXTREME", story:"Crypto exchange run by Sam Bankman-Fried. Valued at $32B. SBF is everywhere.",     historicalMult:{ base:0.0,variance:0.0 }, shortMult:10, verdict_up:"💀 FRAUD",    verdict_down:"💀 FRAUD",   outcome_up:"Collapsed Nov 2022. $8B stolen. SBF convicted.",                   outcome_down:"Collapsed Nov 2022. $8B of customer funds stolen." },
      { name:"BlockFi",   emoji:"🔗", stage:"Series D",  year:2021, known:false, risk:"EXTREME", story:"Earn interest on your crypto. Backed by Goldman Sachs alumni. Seems legit.",        historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"FTX contagion wiped it out. Bankruptcy Nov 2022.",                 outcome_down:"Filed bankruptcy Nov 2022. FTX contagion wiped it out." },
      { name:"Bolt",      emoji:"🔩", stage:"Series E",  year:2021, known:false, risk:"EXTREME", story:"One-click checkout raises $11B valuation. CEO publicly attacks Stripe.",            historicalMult:{ base:0.03,variance:0.03},shortMult:8,  verdict_up:"💀 CRATERED", verdict_down:"💀 CRATERED",outcome_up:"Valuation collapsed 97%. CEO ousted.",                             outcome_down:"Valuation collapsed 97%. CEO ousted. Scandal after scandal." },
      { name:"IRL",       emoji:"📅", stage:"Series C",  year:2021, known:false, risk:"EXTREME", story:"Social calendar app. Claims 20M users. SoftBank leads $170M round.",               historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 FRAUD",    verdict_down:"💀 FRAUD",   outcome_up:"95% of users were fake bots. SEC investigation.",                  outcome_down:"Discovered 95% of users were fake bots. SEC investigation." },
      { name:"Notion",    emoji:"📝", stage:"Series B",  year:2021, known:false, risk:"LOW",     story:"All-in-one workspace. Remote work makes everyone discover it at once.",              historicalMult:{ base:3,  variance:2  }, shortMult:0.5, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Still at $10B. Profitable. Cult following. Didn't crash.",         outcome_down:"Held value while peers crashed. Stable at $10B." },
      { name:"Rippling",  emoji:"⚡", stage:"Series C",  year:2021, known:false, risk:"MEDIUM",  story:"HR, IT, and finance in one platform. Parker Conrad's second startup.",               historicalMult:{ base:4,  variance:3  }, shortMult:0.4, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Still private. $13.5B. Growing fast.",                             outcome_down:"Solid growth but slower than projected." },
      { name:"Airtable",  emoji:"📋", stage:"Series D",  year:2021, known:false, risk:"MEDIUM",  story:"Spreadsheet meets database. Everyone has a different use for it.",                  historicalMult:{ base:1,  variance:1  }, shortMult:1.5, verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"Down round in 2023. Cut to $5.77B from $11B.",                     outcome_down:"Down round 2023. Cut to $5.77B. Funding winter hit them hard." },
      { name:"Argo AI",   emoji:"🚘", stage:"Series B",  year:2021, known:false, risk:"EXTREME", story:"Ford and VW-backed self-driving startup. $3.6B raised. Seems unstoppable.",         historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Ford and VW pulled funding. $3.6B gone. Oct 2022.",                outcome_down:"Shut down Oct 2022. Ford and VW pulled funding. $3.6B gone." },
      { name:"Northvolt", emoji:"🔋", stage:"Series C",  year:2021, known:false, risk:"EXTREME", story:"Swedish battery company. Europe wants its own Tesla battery supply chain.",         historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Filed bankruptcy Nov 2024. $15B raised, couldn't scale.",          outcome_down:"Filed bankruptcy Nov 2024. $15B raised, couldn't scale." },
      { name:"Chime",     emoji:"💚", stage:"Series F",  year:2021, known:false, risk:"HIGH",    story:"Neobank with 13M+ customers. No fees, early paycheck, simple UI.",                  historicalMult:{ base:1,  variance:1  }, shortMult:1.5, verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"13M+ customers. No-fee banking resonated. Growth steady if unspectacular.",   outcome_down:"IPO delayed indefinitely. Valuation cut to $8B. Down 68% from $25B peak." },
      { name:"Brex",          emoji:"💳", stage:"Series D", year:2021, known:false, risk:"MEDIUM",  story:"Corporate cards for startups. $12.3B valuation. Fastest to unicorn in fintech.",   historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"Still private at $12B. Pivoted from SMB to enterprise software.",              outcome_down:"Fired 20% of staff. Lost major SMB clients. Tough pivot." },
      { name:"Deel",          emoji:"🌍", stage:"Series D", year:2021, known:false, risk:"LOW",     story:"Global payroll platform. Helps companies hire anyone anywhere. Boring but essential.",historicalMult:{base:4,variance:2},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $12B. Profitable. One of few ZIRP companies that actually works.",   outcome_down:"Growth slower than projected but still strong fundamentals." },
      { name:"Fast.co",       emoji:"💨", stage:"Series B", year:2021, known:false, risk:"EXTREME", story:"One-click checkout competitor. Raised $124M burning $10M/month.",                   historicalMult:{base:0.0,variance:0.0},shortMult:9,  verdict_up:"💀 DEAD",      verdict_down:"💀 DEAD",   outcome_up:"Shut down April 2022. Burning $10M/month. Never scaled.",                      outcome_down:"Shut down April 2022. Burning $10M/month. Never scaled." },
      { name:"Pipe",          emoji:"🔧", stage:"Series B", year:2021, known:false, risk:"EXTREME", story:"Turns recurring revenue into instant capital. Valued at $2B. Feels revolutionary.",  historicalMult:{base:0.05,variance:0.05},shortMult:7, verdict_up:"💀 CRATERED",  verdict_down:"💀 CRATERED",outcome_up:"CEO fired for misconduct. Valuation destroyed. Restructured at much lower value.",outcome_down:"CEO fired for serious misconduct. Company restructured at fraction of peak." },
      { name:"Clearco",       emoji:"💰", stage:"Series C", year:2021, known:false, risk:"HIGH",    story:"Revenue-based financing for e-commerce brands. Michele Romanow raises $215M.",       historicalMult:{base:0.2,variance:0.3},shortMult:4,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"Survived with massive layoffs. Pivoted strategy. Still operating.",             outcome_down:"Laid off 100s of employees. Valuation cratered. Near death." },
    ]
  },

  "Funding Winter": {
    years:"2022–2023", yearLabel:"2022–2023", modifier:0.3, bullish:false, color:"#ff4444",
    desc:"VCs slam the brakes. Down rounds everywhere.",
    sentiment:"BEAR MARKET",
    companies:[
      { name:"OpenAI",       emoji:"🤖", stage:"Series C",  year:2022, known:true,  risk:"HIGH",    story:"ChatGPT just launched. 1M users in 5 days. VCs were sleeping on this for years.", historicalMult:{ base:12, variance:8  }, shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Fastest product to 100M users. Now $300B+. Changed everything.",  outcome_down:"Slower adoption than expected in the bear market." },
      { name:"Stripe",       emoji:"💳", stage:"Series I",  year:2023, known:true,  risk:"LOW",     story:"Down round. $65B to $50B. VCs panic. But fundamentals are still perfect.",         historicalMult:{ base:2,  variance:1  }, shortMult:0.5, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Recovered to $65B. IPO coming. Still backbone of internet payments.",outcome_down:"Down round hurt. Recovery slower than expected." },
      { name:"Better.com",   emoji:"🏡", stage:"Series D",  year:2022, known:false, risk:"HIGH",    story:"CEO lays off 900 on Zoom before Christmas. Rising rates destroy mortgages.",        historicalMult:{ base:0.05,variance:0.05},shortMult:7,  verdict_up:"💀 CRATERED", verdict_down:"💀 CRATERED",outcome_up:"IPO via SPAC. CEO scandal. Down 93% from peak.",                   outcome_down:"IPO via SPAC. CEO scandal. Down 93% from peak." },
      { name:"Stability AI", emoji:"🎨", stage:"Series A",  year:2022, known:false, risk:"EXTREME", story:"Open-source AI image generation. Stable Diffusion. The anti-OpenAI.",              historicalMult:{ base:0.1,variance:0.2 }, shortMult:5,  verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"Survived but barely. CEO resigned. Missed payroll.",               outcome_down:"CEO resigned. Missed payroll. Valuation collapsed from $1B." },
      { name:"Convoy",       emoji:"🚚", stage:"Series D",  year:2021, known:false, risk:"HIGH",    story:"Digital freight marketplace backed by Amazon and Bill Gates.",                       historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Shut down Oct 2023. $900M raised. Margins crushed it.",            outcome_down:"Shut down Oct 2023. $900M raised. Margins crushed it." },
      { name:"Alto Pharmacy",emoji:"💊", stage:"Series D",  year:2022, known:false, risk:"HIGH",    story:"Online pharmacy promising same-day delivery. Amazon Pharmacy is the rival.",         historicalMult:{ base:0.0,variance:0.0 }, shortMult:8,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Shut down Jan 2024. Amazon Pharmacy won.",                         outcome_down:"Shut down Jan 2024. Couldn't compete with Amazon Pharmacy." },
      { name:"Chainalysis",  emoji:"🔍", stage:"Series F",  year:2022, known:false, risk:"MEDIUM",  story:"Blockchain analytics for governments to trace crypto crime. Recession-proof.",       historicalMult:{ base:3,  variance:2  }, shortMult:0.4, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Still private at $8.6B. Every government is a customer.",          outcome_down:"Growth slowed in the bear market." },
      { name:"Canoo",        emoji:"🚐", stage:"Series B",  year:2022, known:false, risk:"EXTREME", story:"Electric vehicle startup. Subscription model. Running out of cash fast.",           historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"Filed bankruptcy Jan 2025.",                                       outcome_down:"Filed bankruptcy Jan 2025. Never achieved production." },
      { name:"Stability AI",  emoji:"🎨", stage:"Series A", year:2022, known:false, risk:"EXTREME", story:"Open-source AI image generation. Stable Diffusion. The anti-OpenAI.",             historicalMult:{base:0.1,variance:0.2},shortMult:5,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"New CEO. Restructured. Still operating but a shadow of its peak.",             outcome_down:"CEO resigned. Missed payroll. Valuation collapsed from $1B." },
      { name:"Klarna",        emoji:"💳", stage:"Series I", year:2022, known:true,  risk:"HIGH",    story:"Buy now pay later giant. Valuation crashed 85% from $46B to $6.7B. Raising anyway.", historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"IPO 2024 → $15B. Recovered from down round. BNPL category still alive.",      outcome_down:"Down round humiliation. Competitors eating their lunch." },
      { name:"Replit",        emoji:"💻", stage:"Series B", year:2022, known:false, risk:"MEDIUM",  story:"Browser-based coding platform. AI features make it essential for new developers.",   historicalMult:{base:3,variance:3},   shortMult:0.5, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $1.16B. AI coding wave lifts it. 20M+ developers use it.",           outcome_down:"Competition from GitHub Copilot slowed growth significantly." },
      { name:"Jasper AI",     emoji:"✍️", stage:"Series A", year:2022, known:false, risk:"HIGH",    story:"AI writing tool. $1.5B valuation in 18 months. 70,000 paying customers.",           historicalMult:{base:0.2,variance:0.3},shortMult:4,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"Survived but laid off 30% of staff. ChatGPT undercut their entire product.",    outcome_down:"ChatGPT launched and immediately made their product look overpriced." },
      { name:"Cerebral",      emoji:"🧠", stage:"Series C", year:2022, known:false, risk:"EXTREME", story:"Mental health telehealth startup. $4.8B valuation. Adderall prescriptions online.",  historicalMult:{base:0.05,variance:0.05},shortMult:7, verdict_up:"💀 DEAD",      verdict_down:"💀 DEAD",   outcome_up:"DEA investigation. Laid off 20% staff. Valuation destroyed.",                  outcome_down:"Federal investigation for overprescribing controlled substances. Collapsed." },
    ]
  },

  "AI Gold Rush": {
    years:"2023–2024", yearLabel:"2023–2024", modifier:1.8, bullish:true, color:"#44ddff",
    desc:"Every deck mentions GPT. Billions flow in.",
    sentiment:"BULL MARKET",
    companies:[
      { name:"OpenAI",     emoji:"🤖", stage:"Series D",  year:2023, known:true,  risk:"HIGH",    story:"ChatGPT changed everything. Every VC wants in. Microsoft pours in $10B.",           historicalMult:{ base:8,  variance:5  }, shortMult:0.1, verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Fastest growing company in history. Now $300B+.",               outcome_down:"Competition from Google and Anthropic slowing growth." },
      { name:"Anthropic",  emoji:"🧠", stage:"Series C",  year:2023, known:true,  risk:"HIGH",    story:"OpenAI safety team spinoff. Google bets $300M. Building Claude.",                   historicalMult:{ base:6,  variance:4  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Raised $7.3B+. $18B valuation. Claude competes with GPT.",         outcome_down:"OpenAI's dominance limited growth." },
      { name:"Mistral",    emoji:"💫", stage:"Series A",  year:2023, known:false, risk:"MEDIUM",  story:"French AI startup. Three ex-DeepMind researchers. Open source models.",             historicalMult:{ base:7,  variance:5  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Raised $1B. Now $6B. Leading European AI company.",                outcome_down:"US competitors outpaced them." },
      { name:"Perplexity", emoji:"🔍", stage:"Series B",  year:2023, known:false, risk:"HIGH",    story:"AI search engine. Jeff Bezos invests personally. Direct Google competitor.",         historicalMult:{ base:7,  variance:5  }, shortMult:0.2, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"$9B valuation. Growing fast. Google doesn't know how to respond.", outcome_down:"Google's AI search features slowed Perplexity's growth." },
      { name:"Harvey AI",  emoji:"⚖️", stage:"Series B",  year:2023, known:false, risk:"MEDIUM",  story:"AI for lawyers. OpenAI fund invests. Every law firm wants it.",                     historicalMult:{ base:6,  variance:4  }, shortMult:0.25,verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"$3B valuation. Major law firms signed up.",                        outcome_down:"Slower enterprise adoption than hoped." },
      { name:"Scale AI",   emoji:"⚖️", stage:"Series F",  year:2023, known:false, risk:"MEDIUM",  story:"Data labeling for AI training. Every AI company quietly pays them.",                historicalMult:{ base:4,  variance:3  }, shortMult:0.3, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"$14B valuation. Meta and US military are customers.",               outcome_down:"Automation started replacing their core business." },
      { name:"Stability AI",emoji:"🎨",stage:"Series B", year:2023, known:false, risk:"EXTREME", story:"CEO is departing, team is leaving, but the tech is still in demand.",                historicalMult:{ base:0.1,variance:0.2 }, shortMult:5,  verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"Barely survived. New CEO. Restructured.",                          outcome_down:"CEO resigned. Missed payroll. Valuation collapsed 70%." },
      { name:"Northvolt",  emoji:"🔋", stage:"Series D",  year:2023, known:false, risk:"EXTREME", story:"Battery startup still burning cash. Europe needs it but execution failing.",         historicalMult:{ base:0.0,variance:0.0 }, shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Filed bankruptcy Nov 2024.",                                        outcome_down:"Filed bankruptcy Nov 2024. $15B raised. Couldn't scale." },
      { name:"Cohere",        emoji:"🤝", stage:"Series C", year:2023, known:false, risk:"HIGH",    story:"Enterprise AI for businesses. Former Google Brain researchers. Quiet but serious.",  historicalMult:{base:4,variance:3},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $5B. Enterprise contracts growing. Less hype, more revenue.",        outcome_down:"OpenAI and Google dominating enterprise too. Tough competition." },
      { name:"Hugging Face",  emoji:"🤗", stage:"Series D", year:2023, known:false, risk:"MEDIUM",  story:"The GitHub for AI models. Every AI team uses it. Salesforce leads $235M round.",    historicalMult:{base:5,variance:3},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $4.5B. Becomes essential infrastructure for all of AI.",             outcome_down:"Big tech built competing model hubs. Growth slower than expected." },
      { name:"Inflection AI", emoji:"💬", stage:"Series B", year:2023, known:false, risk:"EXTREME", story:"Reid Hoffman and Mustafa Suleyman raise $1.3B. Building Pi, a personal AI.",        historicalMult:{base:0.1,variance:0.2},shortMult:5,  verdict_up:"💀 DEAD",      verdict_down:"💀 DEAD",   outcome_up:"Microsoft hired most of the team including CEO. Company effectively dissolved.", outcome_down:"Microsoft poached the whole team. $1.3B essentially wasted." },
      { name:"ElevenLabs",    emoji:"🎙️", stage:"Series B", year:2024, known:false, risk:"HIGH",    story:"AI voice cloning that sounds indistinguishable from real humans. Raises $80M.",     historicalMult:{base:5,variance:4},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Valued at $1.1B. Voice AI is everywhere. Content creators love it.",           outcome_down:"Regulation and deepfake concerns slowed enterprise adoption." },
      { name:"Imbue",         emoji:"🔬", stage:"Series B", year:2023, known:false, risk:"HIGH",    story:"AI reasoning and coding agents. Raises $200M from Nvidia and others.",              historicalMult:{base:2,variance:3},   shortMult:0.5, verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"Still operating. $1B valuation. Agents category heating up.",                  outcome_down:"Agent AI harder than expected. Burning cash without clear product." },
    ]
  },

  "Crypto Winter": {
    years:"2018–2019", yearLabel:"2018–2019", modifier:0.25, bullish:false, color:"#ff6644",
    desc:"90% drawdowns. Projects evaporate overnight.",
    sentiment:"BEAR MARKET",
    companies:[
      { name:"Coinbase",  emoji:"🪙", stage:"Series E",  year:2018, known:true,  risk:"HIGH",    story:"Bitcoin crashes 80%. Coinbase lays off 30% of staff but keeps building.",           historicalMult:{ base:4,  variance:4  }, shortMult:0.4, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Survived the winter. Direct listing 2021. Now $60B.",              outcome_down:"Multiple rounds of layoffs. Painful but survived." },
      { name:"Ripple",    emoji:"💧", stage:"Series C",  year:2019, known:false, risk:"EXTREME", story:"XRP. Banking blockchain. SEC is watching closely. Still raises $200M.",             historicalMult:{ base:0.5,variance:0.8 }, shortMult:3,  verdict_up:"📉 MIXED",    verdict_down:"💀 CRATERED",outcome_up:"SEC sued them in 2020. Partially won. Still alive at $12B.",       outcome_down:"SEC lawsuit devastated them. Still fighting years later." },
      { name:"Kraken",    emoji:"🐙", stage:"Series B",  year:2019, known:false, risk:"HIGH",    story:"Crypto exchange surviving the bear by cutting costs and focusing on quality.",        historicalMult:{ base:3,  variance:3  }, shortMult:0.5, verdict_up:"🚀 MOON",     verdict_down:"📉 MIXED",   outcome_up:"Never IPO'd. Still private at $10B. Outlasted competitors.",       outcome_down:"Survived but growth was minimal in the winter." },
      { name:"Bitmain",   emoji:"⛏️", stage:"Pre-IPO",  year:2018, known:false, risk:"EXTREME", story:"Bitcoin mining hardware maker. IPO planned. Valued at $12B at peak.",               historicalMult:{ base:0.02,variance:0.03},shortMult:8,  verdict_up:"💀 DEAD",     verdict_down:"💀 DEAD",    outcome_up:"IPO collapsed. Revenue fell 99%. Leadership war.",                 outcome_down:"IPO collapsed. Revenue fell 99%. Essentially dissolved." },
      { name:"Katerra",   emoji:"🧱", stage:"Series B",  year:2018, known:false, risk:"EXTREME", story:"SoftBank-backed construction startup. Raised $865M during FOMO peak.",               historicalMult:{ base:0.01,variance:0.01},shortMult:9,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Burned $2B+. Bankruptcy 2021.",                                     outcome_down:"Burned $2B+. Bankruptcy 2021. WeWork of construction." },
      { name:"Bird",      emoji:"🛴", stage:"Series C",  year:2018, known:false, risk:"EXTREME", story:"Electric scooters. Fastest startup to unicorn ever. Cities banning them.",           historicalMult:{ base:0.02,variance:0.03},shortMult:8,  verdict_up:"💀 BANKRUPT", verdict_down:"💀 BANKRUPT",outcome_up:"Filed bankruptcy Nov 2023.",                                        outcome_down:"Filed bankruptcy Nov 2023. Scooters still everywhere." },
      { name:"Robinhood", emoji:"📈", stage:"Series D",  year:2018, known:false, risk:"HIGH",    story:"Commission-free trading. 6M users. Crypto trading crashes but stocks still work.",  historicalMult:{ base:2,  variance:2  }, shortMult:0.8, verdict_up:"📈 MODEST GAIN", verdict_down:"📉 MIXED",   outcome_up:"Survived crypto winter. IPO 2021. GameStop saga. Now $9B.",        outcome_down:"Crypto crash hurt badly. Barely survived to the IPO." },
      { name:"Ledger",        emoji:"🔒", stage:"Series C", year:2018, known:false, risk:"MEDIUM",  story:"Hardware wallets for crypto. Bear market makes security more important not less.",  historicalMult:{base:4,variance:3},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Raised at $1.5B. Every crypto holder wants a Ledger after the FTX collapse.",  outcome_down:"Consumer crypto interest dried up. Sales slower than expected." },
      { name:"Chamath SPAC",  emoji:"🎯", stage:"SPAC",     year:2019, known:false, risk:"EXTREME", story:"Chamath Palihapitiya raises blank check company. 'The SPAC King.' Everyone follows.", historicalMult:{base:0.3,variance:0.5},shortMult:3,  verdict_up:"📉 MIXED",     verdict_down:"💀 CRATERED",outcome_up:"Some SPACs returned money. Most lost 80%+ when targets failed.",               outcome_down:"Most SPAC targets destroyed value. Retail investors left holding losses." },
      { name:"Celsius Network",emoji:"🌡️",stage:"Series B", year:2018, known:false, risk:"EXTREME", story:"Earn 18% interest on your crypto. Sounds too good to be true.",                    historicalMult:{base:0.0,variance:0.0},shortMult:10, verdict_up:"💀 FRAUD",     verdict_down:"💀 FRAUD",   outcome_up:"Filed bankruptcy 2022. CEO Alex Mashinsky arrested for fraud. $4.7B gone.",    outcome_down:"Filed bankruptcy 2022. CEO arrested. Customer funds stolen." },
      { name:"Dapper Labs",   emoji:"🏀", stage:"Series B", year:2019, known:false, risk:"HIGH",    story:"NBA Top Shot NFTs. Digital basketball cards people pay thousands for.",              historicalMult:{base:1.5,variance:2}, shortMult:1.5, verdict_up:"📉 MIXED",     verdict_down:"📉 MIXED",  outcome_up:"Valued at $7.6B at peak. NFT craze created real revenue briefly.",             outcome_down:"NFT market collapsed. Valuation crushed. Layoffs followed." },
      { name:"Celo",          emoji:"🌱", stage:"Series A", year:2019, known:false, risk:"EXTREME", story:"Mobile-first blockchain for financial inclusion in developing markets.",             historicalMult:{base:0.1,variance:0.3},shortMult:5,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Migrated to Ethereum layer 2. Still alive but much smaller than hoped.",        outcome_down:"Never achieved the adoption promised. Most tokens worthless." },
    ]
  },
  "Post-9/11 Freeze": {
    years:"2001–2002", yearLabel:"2001–2002", modifier:0.18, bullish:false, color:"#ff4444",
    desc:"Capital dries up. Nobody is investing anything.",
    sentiment:"BEAR MARKET",
    companies:[
      { name:"LinkedIn",      emoji:"💼", stage:"Seed",     year:2003, known:true,  risk:"MEDIUM",  story:"Professional network. Hard to raise money right now. Only $4.7M found.",          historicalMult:{base:5,variance:6},   shortMult:0.3, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Microsoft acquired for $26B in 2016. Now has 1B+ users.",                      outcome_down:"Slow early growth. Hard era to launch in." },
      { name:"Salesforce",    emoji:"☁️", stage:"Series B", year:2001, known:true,  risk:"MEDIUM",  story:"SaaS in the middle of the dot-com crash. Everyone says the market is dead.",       historicalMult:{base:7,variance:5},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"IPO 2004. Created the SaaS category. Now $220B.",                              outcome_down:"Survived but growth was slow in this brutal era." },
      { name:"Skype",         emoji:"📞", stage:"Seed",     year:2003, known:true,  risk:"MEDIUM",  story:"Free internet calls when phone bills are still huge. Raises $8.5M.",               historicalMult:{base:6,variance:5},   shortMult:0.25,verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"eBay acquired for $2.6B. Then Microsoft for $8.5B.",                            outcome_down:"Took a while to gain traction in this tough era." },
      { name:"MySpace",       emoji:"🎸", stage:"Seed",     year:2003, known:true,  risk:"HIGH",    story:"Social network for music fans. First real social media in the US.",               historicalMult:{base:3,variance:8},   shortMult:0.4, verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"News Corp bought for $580M. Then Facebook happened.",                           outcome_down:"Facebook destroyed it. Sold for $35M eventually." },
      { name:"WordPress",     emoji:"📝", stage:"Seed",     year:2003, known:false, risk:"LOW",     story:"Open source blogging platform. Free. Anyone can make a website.",                  historicalMult:{base:8,variance:4},   shortMult:0.1, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Powers 43% of the entire internet. Still growing.",                             outcome_down:"Growth was slow but steady." },
      { name:"Friendster",    emoji:"👥", stage:"Series A", year:2002, known:false, risk:"HIGH",    story:"The original social network. Google offers $30M to buy it. They say no.",          historicalMult:{base:0.3,variance:0.4},shortMult:3,  verdict_up:"📉 MIXED",     verdict_down:"💀 DEAD",   outcome_up:"Turned down Google. Facebook came. Shut down 2011.",                            outcome_down:"Rejected Google's $30M offer. Never recovered." },
      { name:"Overture",      emoji:"🔎", stage:"Series B", year:2001, known:false, risk:"MEDIUM",  story:"Pay-per-click ads. The model Google will copy and dominate.",                      historicalMult:{base:3,variance:3},   shortMult:0.4, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Yahoo acquired for $1.63B in 2003.",                                            outcome_down:"Google's ad model beat them despite the acquisition." },
      { name:"Shutterstock",  emoji:"📸", stage:"Seed",     year:2003, known:false, risk:"LOW",     story:"Stock photos online for $49/month. Photographers hate it.",                        historicalMult:{base:6,variance:4},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"IPO 2012. Now $3.5B. Changed how media buys images.",                           outcome_down:"Grew slowly but steadily through the tough era." },
      { name:"Netflix",       emoji:"🎬", stage:"Series D", year:2002, known:true,  risk:"HIGH",    story:"DVD by mail. Blockbuster laughs. Stock at $1 after dot-com crash. Seems dead.",    historicalMult:{base:14,variance:6},  shortMult:0.05,verdict_up:"🚀 GENERATIONAL",verdict_down:"📉 MIXED",outcome_up:"Survived. Streaming. Now $250B. Destroyed Blockbuster.",               outcome_down:"Rough patch but eventually dominated entertainment." },
      { name:"Vonage",        emoji:"📟", stage:"Series A", year:2002, known:false, risk:"MEDIUM",  story:"Voice calls over internet. Disrupting telecom with cheap unlimited calling.",       historicalMult:{base:2,variance:2},   shortMult:1,   verdict_up:"📈 MODEST GAIN",verdict_down:"📉 MIXED",  outcome_up:"IPO 2006. Ericsson acquired for $6.2B in 2022.",                                outcome_down:"Never found footing against Skype. Grew slowly." },
      { name:"Basecamp",      emoji:"🗂️", stage:"Seed",    year:2003, known:false, risk:"LOW",     story:"Project management software. Jason Fried builds it for his own agency. No VC.",    historicalMult:{base:5,variance:3},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Profitable from day one. Still independent. $100M+ ARR. No IPO ever.",          outcome_down:"Grew slowly but steadily. Never the excitement VCs wanted." },
      { name:"Craigslist",    emoji:"📋", stage:"Seed",     year:2002, known:true,  risk:"LOW",     story:"Free classified ads. Craig Newmark never wanted it to be big. No ads, no VC.",     historicalMult:{base:6,variance:3},   shortMult:0.2, verdict_up:"🚀 MOON",      verdict_down:"📉 MIXED",  outcome_up:"Still private. Destroyed newspaper classifieds. Craig is fine with that.",      outcome_down:"Growth slower than expected but dominant in classifieds." },
    ]
  },

};

const ERA_NAMES = Object.keys(ERA_POOLS);
const ALLOC_BASE = { micro:0.06, small:0.12, mid:0.20, large:0.32, mega:0.48 };

function safeN(n, fb=0) { return (typeof n==="number" && isFinite(n)) ? n : fb; }

function calcMax(s, total) {
  const base = ALLOC_BASE[s.alloc] || 0.2;
  return Math.max(500, Math.floor(safeN(total * base * 1.6, 1000)));
}

// ─── SIMULATION ───────────────────────────────────────────────────────────────
// Risk level controls: ceiling, floor, black swan chance, lightning chance
const RISK_PARAMS = {
  LOW:     { ceil:5,  floor:0.6,  bsChance:0.03, bsFloor:0.5, bsCeil:0.9,  lightChance:0.01, lightMin:5,  lightMax:8  },
  MEDIUM:  { ceil:12, floor:0.2,  bsChance:0.08, bsFloor:0.1, bsCeil:0.4,  lightChance:0.02, lightMin:12, lightMax:20 },
  HIGH:    { ceil:25, floor:0.05, bsChance:0.15, bsFloor:0.03,bsCeil:0.25, lightChance:0.03, lightMin:20, lightMax:40 },
  EXTREME: { ceil:40, floor:0.01, bsChance:0.35, bsFloor:0.01,bsCeil:0.15, lightChance:0.04, lightMin:30, lightMax:60 },
};

function simulate(startup, cost, eraModifier, isShort) {
  const hm = startup.historicalMult;
  const base = safeN(hm.base, 0);
  const variance = safeN(hm.variance, 0);
  const rp = RISK_PARAMS[startup.risk] || RISK_PARAMS.MEDIUM;

  // Raw return: base ± variance, influenced by era modifier
  const eraScale = Math.max(0.2, Math.min(2.5, safeN(eraModifier, 1)));
  let rawReturn = base + (Math.random() - 0.4) * variance;
  rawReturn = rawReturn * eraScale;

  // Black swan chance scales with risk level
  const blackSwan = Math.random() < rp.bsChance;
  let longMult;
  if (blackSwan) {
    // Black swan: usually bad, occasionally a pop — severity scales with risk
    longMult = Math.random() < 0.75
      ? rp.bsFloor + Math.random() * (rp.bsCeil - rp.bsFloor)
      : rawReturn * (1.2 + Math.random() * 1.5);
  } else {
    longMult = Math.max(rp.floor, rawReturn);
  }

  // Lightning strike: rare uncapped moonshot — scales with risk level
  const lightning = !blackSwan && Math.random() < rp.lightChance;
  if (lightning) {
    longMult = rp.lightMin + Math.random() * (rp.lightMax - rp.lightMin);
  } else {
    // Cap by risk level — LOW RISK cannot return 20x no matter what
    longMult = Math.min(longMult, rp.ceil);
  }

  let mult, pnl, finalValue;
  if (isShort) {
    // Short: profit when stock goes down, lose when it goes up
    const shortSuccess = longMult < 1;
    if (shortSuccess) {
      // Company tanked — short pays out
      mult = Math.min(startup.shortMult * (1 + Math.random()), 4);
    } else {
      // Company mooned — short loses
      mult = Math.max(0.02, 1 / longMult);
    }
  } else {
    mult = longMult;
  }

  const c = safeN(cost, 1000);
  finalValue = safeN(c * mult, 0);
  pnl = finalValue - c;

  // Determine verdict and outcome based on actual simulation result
  const won = mult >= 1;
  let verdict, outcome;
  if (isShort) {
    verdict = won ? "🎯 SHORT PAYS OFF" : "📉 SHORT FAILED";
    outcome = won
      ? `Short worked. Company tanked and you profited ${mult.toFixed(1)}x.`
      : `Short backfired. Company held up. You lost.`;
  } else if (lightning) {
    // Lightning strike always a win regardless of company history
    verdict = "⚡ LIGHTNING STRIKE";
    outcome = `Against all odds, this one exploded. ${mult.toFixed(1)}x return. You got lucky — or smart.`;
  } else {
    if (mult >= 5)       { verdict = startup.verdict_up;   outcome = startup.outcome_up; }
    else if (mult >= 2)  { verdict = "📈 SOLID RETURN";    outcome = startup.outcome_up; }
    else if (mult >= 1)  { verdict = "📈 MODEST GAIN";     outcome = startup.outcome_up; }
    else if (mult >= 0.3){ verdict = startup.verdict_down; outcome = startup.outcome_down; }
    else                 { verdict = "💀 NEAR WIPEOUT";    outcome = startup.outcome_down; }
  }

  return { finalValue, pnl, multiplier:safeN(mult,0), cost:c, verdict, outcome, lightning, isShort };
}

function fmt(n) {
  if (!isFinite(n)) return "$0";
  if (n < 0) return `-${fmt(Math.abs(n))}`;
  if (n >= 1e12) return `$${(n/1e12).toFixed(2)}T`;
  if (n >= 1e9)  return `$${(n/1e9).toFixed(2)}B`;
  if (n >= 1e6)  return `$${(n/1e6).toFixed(2)}M`;
  if (n >= 1e3)  return `$${(n/1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}
function randBudget() { return [10000,15000,20000,25000,35000,50000,75000,100000][Math.floor(Math.random()*8)]; }
function pctChange(from, to) { if (!from||from===0) return 0; return ((to-from)/Math.abs(from))*100; }

const SIM_NAMES = ["Kwame A.","Jordan T.","Priya S.","Marcus B.","Sofia L.","Dev P.","Aaliyah W.","Luca M.","Zara K.","Tyler R.","Nia O.","Chen W.","Fatima H.","James D.","Elena V.","Kofi A.","Sarah J.","Ravi N.","Aisha M.","Blake H."];
function genLeaderboard() {
  return SIM_NAMES.map(name => {
    const r = Math.random();
    let val;
    if (r < 0.01)      val = 1e9 + Math.random()*5e9;
    else if (r < 0.12) val = 1e8 + Math.random()*9e8;
    else if (r < 0.35) val = 1e6 + Math.random()*9e7;
    else if (r < 0.65) val = 1e5 + Math.random()*9e5;
    else               val = Math.random()*9e4;
    return { name, val };
  }).sort((a,b) => b.val-a.val);
}

function Sparkles({ count=6 }) {
  const pts = useRef(Array.from({length:count}, ()=>({x:Math.random()*100, delay:Math.random()*2, sz:6+Math.random()*8})));
  return (
    <>
      <style>{`@keyframes spk{0%,100%{opacity:0;transform:translateY(0) scale(0.4)}50%{opacity:1;transform:translateY(-12px) scale(1)}}`}</style>
      {pts.current.map((p,i) => <span key={i} style={{position:"absolute",left:`${p.x}%`,top:-10,fontSize:p.sz,animation:`spk 2s ${p.delay}s infinite`,color:"#ffd700",pointerEvents:"none"}}>✦</span>)}
    </>
  );
}

function AnimNum({ value, duration=1600, color }) {
  const [d, setD] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    const s=prev.current, t0=performance.now();
    const go=ts=>{const p=Math.min((ts-t0)/duration,1),e=1-Math.pow(1-p,4);setD(s+(value-s)*e);if(p<1)requestAnimationFrame(go);else prev.current=value;};
    requestAnimationFrame(go);
  }, [value]);
  return <span style={{color}}>{fmt(d)}</span>;
}

function SlotBox({ value, spinning }) {
  const [fl, setFl] = useState(false);
  const text  = typeof value === "object" ? value.text  : value;
  const color = typeof value === "object" ? value.color : "#ff88ff";
  useEffect(() => { if (!spinning) { setFl(true); setTimeout(()=>setFl(false), 500); } }, [spinning, text]);
  return (
    <div style={{border:`1px solid ${spinning?"#444":color+"99"}`,background:spinning?"rgba(0,0,0,0.25)":"rgba(0,0,0,0.4)",borderRadius:4,padding:"20px 12px",textAlign:"center",transition:"border-color 0.15s, background 0.3s",width:"100%",maxWidth:"100%",boxSizing:"border-box",overflow:"hidden"}}>
      <div style={{fontSize:9,letterSpacing:3,color:"#ccc",marginBottom:10}}>FUNDING ERA</div>
      <div style={{fontSize:15,fontWeight:700,minHeight:40,display:"flex",alignItems:"center",justifyContent:"center",
        color: fl ? "#ffffff" : color,
        textShadow: !fl ? `0 0 14px ${color}99` : "none",
        transition:"color 0.1s",lineHeight:1.4}}>
        {text}
      </div>
    </div>
  );
}

function RiskBadge({ level }) {
  const col = level==="EXTREME"?"#ff4444":level==="HIGH"?"#ff8844":level==="MEDIUM"?"#ffcc44":"#44ff88";
  return <span style={{fontSize:9,letterSpacing:2,padding:"2px 7px",borderRadius:2,color:col,border:"1px solid currentColor",background:`${col}18`}}>{level} RISK</span>;
}

function JourneyGraph({ snapshots, budget }) {
  const W=340,H=150,PAD=40,RPAD=6,TPAD=22,BPAD=28;
  const vals=snapshots.map(s=>s.value);
  const finalVal=snapshots[snapshots.length-1]?.value??budget;
  const hitBillion=Math.max(...vals)>=1e9;
  // Log scale: top is always $1B (or higher if exceeded), floor just below the lowest point
  const posVals=vals.filter(v=>v>0);
  const rawFloor=Math.min(...(posVals.length?posVals:[budget]), budget);
  const floorV=Math.max(1000, rawFloor*0.5);
  const topV=Math.max(1e9, Math.max(...vals)*1.1);
  const lTop=Math.log10(topV), lFloor=Math.log10(floorV), lRange=lTop-lFloor||1;
  const toX=i=>PAD+(i/(snapshots.length-1||1))*(W-PAD-RPAD);
  const toY=v=>{
    const cv=Math.max(v,floorV);
    return TPAD+(1-(Math.log10(cv)-lFloor)/lRange)*(H-TPAD-BPAD);
  };
  const pts=snapshots.map((s,i)=>({x:toX(i),y:toY(s.value),s}));
  const lineD=pts.map((p,i)=>`${i===0?"M":"L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const fillD=lineD+` L${pts[pts.length-1].x.toFixed(1)},${(H-BPAD).toFixed(1)} L${pts[0].x.toFixed(1)},${(H-BPAD).toFixed(1)} Z`;
  const fc=pColor(finalVal);
  const totalPct=pctChange(budget,finalVal);
  const yBillion=toY(1e9);
  const pctToB=Math.min((Math.max(finalVal,0)/1e9)*100,100);
  return (
    <div>
      <div style={{fontSize:9,color:"#ccc",letterSpacing:3,marginBottom:6}}>PORTFOLIO JOURNEY</div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:8}}>
        <div style={{fontSize:12,color:fc,fontWeight:700}}>{totalPct>=0?"+":""}{totalPct.toFixed(1)}% total return</div>
        <div style={{fontSize:10,fontWeight:700,color:hitBillion?"#ffd700":"#999"}}>
          {hitBillion?"🏆 $1B REACHED":`${pctToB.toFixed(2)}% of the way to $1B`}
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{display:"block",width:"100%",height:"auto"}} preserveAspectRatio="xMidYMid meet">
        {/* $1B target line — always visible, gold */}
        <line x1={PAD} y1={yBillion.toFixed(1)} x2={W-RPAD} y2={yBillion.toFixed(1)} stroke={hitBillion?"#ffd700":"rgba(255,215,0,0.45)"} strokeWidth="1.2" strokeDasharray="5,4"/>
        <text x={(PAD-3).toFixed(1)} y={(yBillion+3).toFixed(1)} textAnchor="end" fontSize="8" fontWeight="700" fill="#ffd700">$1B</text>
        {/* starting budget line */}
        <line x1={PAD} y1={toY(budget).toFixed(1)} x2={W-RPAD} y2={toY(budget).toFixed(1)} stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="2,4"/>
        <text x={(PAD-3).toFixed(1)} y={(toY(budget)+3).toFixed(1)} textAnchor="end" fontSize="7" fill="#999">{fmt(budget)}</text>
        <defs><linearGradient id="gfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={fc} stopOpacity="0.25"/><stop offset="100%" stopColor={fc} stopOpacity="0.02"/></linearGradient></defs>
        <path d={fillD} fill="url(#gfill)"/>
        <path d={lineD} fill="none" stroke={fc} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
        {pts.map((p,i)=>{const rPct=pctChange(budget,p.s.value);const c=pColor(p.s.value);const hit=p.s.value>=1e9;return(
          <g key={i}>
            <circle cx={p.x.toFixed(1)} cy={p.y.toFixed(1)} r={hit?"5":"4"} fill={hit?"#ffd700":c} stroke="#060810" strokeWidth="1.5"/>
            <text x={p.x.toFixed(1)} y={(H-BPAD+13).toFixed(1)} textAnchor="middle" fontSize="8" fill="#aaa">{p.s.label}</text>
            <text x={p.x.toFixed(1)} y={(p.y-8).toFixed(1)} textAnchor="middle" fontSize="8" fontWeight={hit?"700":"400"} fill={hit?"#ffd700":c}>{hit?"🏆":""}{rPct>=0?"+":""}{rPct.toFixed(0)}%</text>
          </g>
        );})}
      </svg>
    </div>
  );
}

function Leaderboard({ playerVal }) {
  const [board] = useState(() => {
    const lb = genLeaderboard();
    lb.push({ name:"You", val:playerVal, isYou:true });
    return lb.sort((a,b)=>b.val-a.val);
  });
  return (
    <div>
      <div style={{fontSize:9,color:"#aaa",letterSpacing:3,marginBottom:10}}>🏆 LEADERBOARD</div>
      {board.map((e,i) => {
        const c = pColor(e.val);
        return (
          <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 8px",marginBottom:3,borderRadius:3,background:e.isYou?"rgba(0,255,100,0.06)":"rgba(255,255,255,0.02)",border:`1px solid ${e.isYou?"rgba(0,255,100,0.2)":"rgba(255,255,255,0.04)"}`}}>
            <div style={{fontSize:11,fontWeight:900,color:i<3?"#ffd700":"#555",width:20,textAlign:"center"}}>{i+1}</div>
            <div style={{flex:1,fontSize:12,fontWeight:e.isYou?900:400,color:e.isYou?"#fff":"#aaa"}}>{e.name}{e.isYou?" 👈":""}</div>
            <div style={{fontSize:12,fontWeight:700,color:c}}>{fmt(e.val)}</div>
            <div style={{fontSize:9,width:20,textAlign:"right"}}>{getTier(e.val).emoji}</div>
          </div>
        );
      })}
    </div>
  );
}

// ─── DIFFICULTY BUDGETS ───────────────────────────────────────────────────────
const DIFFICULTIES = [
  { key:"easy",   label:"EASY",   emoji:"🌱", budget:10_000_000, color:"#00ff64", desc:"Start with $10M. Room to breathe. Great for learning the ropes." },
  { key:"medium", label:"MEDIUM", emoji:"📊", budget:1_000_000,  color:"#ffcc44", desc:"Start with $1M. One bad round hurts. Real decisions matter." },
  { key:"hard",   label:"HARD",   emoji:"💀", budget:100_000,    color:"#ff4444", desc:"Start with $100K. One wrong all-in and you're liquidated. No mercy." },
];

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [screen,     setScreen]    = useState("intro");
  const [blind,      setBlind]     = useState(false);
  const [difficulty, setDifficulty]= useState(null); // "easy"|"medium"|"hard"
  const [budget,     setBudget]    = useState(0);
  const [trueVal,    setTrueVal]   = useState(0);
  const [round,      setRound]     = useState(0);
  const [portfolio,  setPortfolio] = useState([]);
  const [snapshots,  setSnapshots] = useState([]);
  const [phase,      setPhase]     = useState("spin");
  const [reSpins,    setReSpins]   = useState(1);
  const [shortsLeft, setShortsLeft]= useState(1); // one short per game

  // Spin state
  const [sSpin,     setSSpin]     = useState(false);
  const [sEraKey,   setSEraKey]   = useState(null);
  const [sOpts,     setSOpts]     = useState([]);
  const [dEra,      setDEra]      = useState({ text:"???", color:"#ff88ff" });
  // Era reveal pause
  const [showReveal,setShowReveal]= useState(false);

  // Pick state
  const [sSel,      setSSel]      = useState(null);
  const [sInvest,   setSInvest]   = useState(0);
  const [sResult,   setSResult]   = useState(null);
  const [sReveal,   setSReveal]   = useState(false);
  const [isShort,   setIsShort]   = useState(false);

  const resetRound = () => {
    setSSel(null); setSInvest(0); setSResult(null); setSReveal(false);
    setSEraKey(null); setSOpts([]); setDEra({ text:"???", color:"#ff88ff" }); setShowReveal(false); setIsShort(false);
  };

  const startGame = (diff, b) => {
    const diffObj = DIFFICULTIES.find(d => d.key === diff) || DIFFICULTIES[1];
    const bg = diffObj.budget;
    setBudget(bg); setTrueVal(bg); setPortfolio([]); setRound(0);
    setSnapshots([{ label:"Start", value:bg }]);
    setDifficulty(diff); setBlind(b); setPhase("spin"); setReSpins(1); setShortsLeft(1);
    resetRound(); setScreen("game");
  };

  const doSpin = (isRe=false) => {
    if (isRe && reSpins < 1) return;
    if (isRe) setReSpins(r => r-1);
    // Reset everything and force back to spin screen so animation is visible
    setPhase("spin");
    setSSpin(true); setShowReveal(false);
    setSSel(null); setSInvest(0); setSResult(null); setSReveal(false);
    setSEraKey(null); setSOpts([]); setIsShort(false);
    setDEra({ text:"???", color:"#ff88ff" });

    let e = 0;
    const ei = setInterval(() => {
      const randomEraKey = ERA_NAMES[Math.floor(Math.random()*ERA_NAMES.length)];
      const randomEra = ERA_POOLS[randomEraKey];
      // Color the spinning text by era type — green bull, red bear, gold bubble
      const spinColor = randomEra.bullish
        ? (randomEra.modifier > 2 ? "#ffd700" : "#00ff64")
        : "#ff4444";
      setDEra({ text: randomEraKey, color: spinColor });
      e++;
      if (e > 20) {
        clearInterval(ei);
        const eraKey = ERA_NAMES[Math.floor(Math.random()*ERA_NAMES.length)];
        const era = ERA_POOLS[eraKey];
        setSEraKey(eraKey);
        const landedColor = era.bullish
          ? (era.modifier > 2 ? "#ffd700" : "#00ff64")
          : "#ff4444";
        setDEra({ text:`${eraKey} · ${era.years}`, color: landedColor });
        setSSpin(false);

        // Era reveal pause: show landed era for 1.6s before companies appear
        setShowReveal(true);
        setTimeout(() => {
          // Pick companies: heavily favor unknown — 15% chance of 1 famous name
          const pool = era.companies;
          const unknown = pool.filter(s => !s.known).sort(() => Math.random()-0.5);
          const famous  = pool.filter(s =>  s.known).sort(() => Math.random()-0.5);
          const famousCount = Math.random() < 0.15 ? 1 : 0;
          const unknownSlots = 4 - famousCount;
          const picks = [
            ...unknown.slice(0, unknownSlots),
            ...famous.slice(0, famousCount),
          ].sort(() => Math.random()-0.5);
          // Fallback if not enough
          setSOpts(picks.length >= 2 ? picks : pool.sort(()=>Math.random()-0.5).slice(0,4));
          setShowReveal(false);
          setPhase("pick");
        }, 1600);
      }
    }, 60);
  };

  const handleSel = (s) => {
    setSSel(s);
    setSInvest(Math.floor(trueVal * 0.5));
  };

  const currentEra = sEraKey ? ERA_POOLS[sEraKey] : null;
  const allInAmount = Math.floor(trueVal);
  const isAllIn = sInvest >= allInAmount;

  const confirmInvest = () => {
    if (!sSel || sInvest <= 0) return;
    setSReveal(true);
    const actualCost = isAllIn ? trueVal : sInvest;
    const r = simulate(sSel, actualCost, currentEra?.modifier ?? 1, isShort);
    setSResult(r);
  };

  const bookResult = () => {
    const actualCost = isAllIn ? trueVal : sInvest;
    const newVal = safeN(trueVal,0) - actualCost + safeN(sResult.finalValue,0);
    setPortfolio(p => [...p, { startup:sSel, eraName:sEraKey, ...sResult, cost:actualCost }]);
    setTrueVal(newVal);
    setSnapshots(s => [...s, { label:`R${round+1}`, value:newVal }]);
    // Deduct short if used
    if (isShort) setShortsLeft(0);
    // End early only if all-in AND dropped under $100K
    if (isAllIn && newVal < 1e5) { setPhase("final"); return; }
    // Also end if just plain dropped under $100K (any bet)
    if (newVal < 1e5) { setPhase("final"); return; }
    const next = round + 1;
    if (next >= 5) { setPhase("final"); return; }
    setRound(next); resetRound(); setPhase("spin");
  };

  const S = {
    bg:   { minHeight:"100vh", background:"#060810", fontFamily:"'Courier New',monospace", color:"#ccddcc", position:"relative", overflowX:"hidden" },
    grid: { position:"fixed", inset:0, zIndex:0, pointerEvents:"none", backgroundImage:`linear-gradient(rgba(0,255,100,0.02) 1px,transparent 1px),linear-gradient(90deg,rgba(0,255,100,0.02) 1px,transparent 1px)`, backgroundSize:"42px 42px" },
    scan: { position:"fixed", inset:0, zIndex:0, pointerEvents:"none", background:"repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.08) 2px,rgba(0,0,0,0.08) 4px)" },
    wrap: { position:"relative", zIndex:1, maxWidth:560, margin:"0 auto", padding:"16px 14px" },
    card: (ac="rgba(0,255,100,0.15)") => ({ border:`1px solid ${ac}`, background:"rgba(0,0,0,0.35)", borderRadius:4, padding:"13px", marginBottom:9 }),
    btn:  (on=true,full=false) => ({ background:on?"#00ff64":"rgba(0,255,100,0.06)", color:on?"#000":"#555", border:on?"none":"1px solid #333", padding:full?"14px":"13px 28px", width:full?"100%":"auto", fontSize:12, fontWeight:900, letterSpacing:3, cursor:on?"pointer":"not-allowed", fontFamily:"inherit", borderRadius:2, boxShadow:on?"0 0 16px rgba(0,255,100,0.25)":"none", transition:"all 0.15s" }),
    respin: () => ({ background:"rgba(255,170,0,0.1)", border:"1px solid rgba(255,170,0,0.35)", color:"#ffcc44", fontFamily:"inherit", fontSize:10, fontWeight:700, letterSpacing:2, padding:"13px 12px", cursor:"pointer", borderRadius:2, whiteSpace:"nowrap" }),
  };

  const pc = pColor(trueVal);
  const isGold = trueVal >= 1e9;

  const Header = () => (
    <div style={{marginBottom:16}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
        <div>
          <div style={{fontSize:9,letterSpacing:4,color:"#00ff64"}}>🏗 VC SIMULATOR · {(difficulty||"medium").toUpperCase()}</div>
          <div style={{fontSize:19,fontWeight:900,color:"#ffffff"}}>ROUND {round+1}<span style={{color:"#333"}}>/5</span></div>
        </div>
        <div style={{textAlign:"right"}}>
          <div style={{display:"flex",gap:8,justifyContent:"flex-end",marginBottom:2}}>
            {reSpins>0 ? <div style={{fontSize:9,color:"#ffcc44"}}>🔄 {reSpins} RE-SPIN</div>
                       : <div style={{fontSize:9,color:"#333"}}>NO RE-SPIN</div>}
            {shortsLeft>0 ? <div style={{fontSize:9,color:"#ff8844"}}>📉 {shortsLeft} SHORT</div>
                          : <div style={{fontSize:9,color:"#333"}}>NO SHORT</div>}
          </div>
          <div style={{position:"relative",marginTop:2,display:"inline-block"}}>
            {isGold && <Sparkles count={6}/>}
            <div style={{fontSize:14,fontWeight:900,color:pc,textShadow:isGold?"0 0 14px rgba(255,215,0,0.7)":"none"}}>{fmt(trueVal)}</div>
          </div>
        </div>
      </div>
      <div style={{marginTop:8}}>
        <div style={{height:2,background:"rgba(255,255,255,0.07)",borderRadius:2,overflow:"hidden"}}>
          <div style={{height:"100%",width:`${Math.min(Math.max((trueVal/1e9)*100,0),100)}%`,background:`linear-gradient(90deg,${pc},${pc}cc)`,borderRadius:2,transition:"width 1s ease"}}/>
        </div>
        <div style={{fontSize:9,color:"#aaa",marginTop:3,textAlign:"right"}}>{((Math.max(trueVal,0)/1e9)*100).toFixed(4)}% to $1B</div>
      </div>
      <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:12}}>
        {[0,1,2,3,4].map(i => <div key={i} style={{width:7,height:7,borderRadius:"50%",background:i<round?"#00ff64":i===round?"#fff":"#1e1e1e",border:`1px solid ${i<=round?"#00ff64":"#333"}`}}/>)}
      </div>
    </div>
  );

  const Copyright = () => (
    <div style={{textAlign:"center",marginTop:28,paddingBottom:20,fontSize:9,color:"#333",letterSpacing:2}}>
      © {new Date().getFullYear()} Nnamdi Orjioke · ROAD TO A BILLION
    </div>
  );

  // ─── INTRO ────────────────────────────────────────────────────────────────
  if (screen==="intro") return (
    <div style={S.bg}><div style={S.grid}/><div style={S.scan}/>
      <div style={S.wrap}>
        <div style={{textAlign:"center",marginBottom:22,paddingTop:14}}>
          <div style={{fontSize:9,letterSpacing:5,color:"#00ff64",marginBottom:6}}>◈ VENTURE CAPITALIST SIMULATOR ◈</div>
          <h1 style={{fontSize:26,fontWeight:900,margin:"0 0 4px",color:"#ffffff",textShadow:"0 0 24px rgba(0,255,100,0.4)",letterSpacing:-1}}>ROAD TO A <span style={{color:"#ffd700"}}>BILLION</span></h1>
          <div style={{fontSize:10,color:"#777",letterSpacing:2}}>5 ROUNDS · REAL STARTUPS · REAL ERAS · SHORT SELLING</div>
        </div>
        <div style={{...S.card("rgba(255,215,0,0.12)"),marginBottom:14}}>
          <div style={{fontSize:9,color:"#ffd700",letterSpacing:3,marginBottom:10}}>🏆 INVESTOR TIERS</div>
          {TIERS.map(t => (
            <div key={t.badge} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0",borderBottom:"1px solid rgba(255,255,255,0.05)"}}>
              <span style={{fontSize:15}}>{t.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:11,fontWeight:700,color:t.color}}>{t.badge}</div>
                <div style={{fontSize:10,color:"#aaa",marginTop:1}}>{t.ref}</div>
              </div>
              <div style={{fontSize:10,color:t.color,fontWeight:700,textAlign:"right"}}>
                {t.min>=1e9?"$1B+":t.min>=1e8?"$100M+":t.min>=1e6?"$1M+":t.min>=1e5?"$100K+":"Under $100K"}
              </div>
            </div>
          ))}
        </div>
        <div style={{...S.card("rgba(255,140,0,0.12)"),marginBottom:16}}>
          <div style={{fontSize:9,color:"#ffaa44",letterSpacing:3,marginBottom:8}}>⚠ RULES</div>
          <div style={{fontSize:11,color:"#ddd",lineHeight:2.0}}>
            · Spin a funding era — companies shown are real startups from that period<br/>
            · Go LONG to bet on growth, or SHORT to bet on failure<br/>
            · You only get 1 short per game — use it wisely<br/>
            · Use the slider to set how much to invest<br/>
            · Going all-in only ends the game if you drop under $100K<br/>
            · 1 re-spin per game · Drop under $100K = liquidated
          </div>
        </div>
        <button onClick={() => setScreen("diffSelect")} style={S.btn(true,true)}>START INVESTING</button>
        <Copyright/>
      </div>
    </div>
  );

  // ─── DIFFICULTY ───────────────────────────────────────────────────────────
  if (screen==="diffSelect") return (
    <div style={S.bg}><div style={S.grid}/><div style={S.scan}/>
      <div style={S.wrap}>
        <div style={{textAlign:"center",marginBottom:24,paddingTop:14}}>
          <div style={{fontSize:9,letterSpacing:4,color:"#00ff64",marginBottom:6}}>SELECT DIFFICULTY</div>
          <div style={{fontSize:20,fontWeight:900,color:"#fff"}}>ROAD TO A BILLION</div>
          <div style={{fontSize:10,color:"#555",marginTop:4}}>Your starting budget. Choose wisely.</div>
        </div>
        {DIFFICULTIES.map(d => (
          <button key={d.key} onClick={() => { setDifficulty(d.key); setScreen("visSelect"); }}
            style={{...S.card(`${d.color}33`),cursor:"pointer",fontFamily:"inherit",color:"#ccddcc",textAlign:"left",width:"100%",marginBottom:12,transition:"all 0.2s"}}
            onMouseOver={e => e.currentTarget.style.borderColor = d.color+"88"}
            onMouseOut={e  => e.currentTarget.style.borderColor = d.color+"33"}>
            <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:6}}>
              <span style={{fontSize:26}}>{d.emoji}</span>
              <div style={{flex:1}}>
                <div style={{fontWeight:900,fontSize:14,color:d.color,letterSpacing:2}}>{d.label}</div>
                <div style={{fontSize:12,color:"#ffd700",fontWeight:700,marginTop:2}}>Start: {fmt(d.budget)}</div>
              </div>
            </div>
            <div style={{fontSize:11,color:"#bbb",lineHeight:1.7}}>{d.desc}</div>
          </button>
        ))}
        <button onClick={() => setScreen("intro")} style={{background:"transparent",border:"none",color:"#aaa",fontFamily:"inherit",fontSize:11,cursor:"pointer",letterSpacing:2}}>← BACK</button>
        <Copyright/>
      </div>
    </div>
  );

  // ─── VISIBILITY SELECT ────────────────────────────────────────────────────
  if (screen==="visSelect") return (
    <div style={S.bg}><div style={S.grid}/><div style={S.scan}/>
      <div style={S.wrap}>
        <div style={{textAlign:"center",marginBottom:24,paddingTop:14}}>
          <div style={{fontSize:9,letterSpacing:4,color:"#00ff64",marginBottom:6}}>SELECT MODE</div>
          <div style={{fontSize:20,fontWeight:900,color:"#fff"}}>ROAD TO A BILLION</div>
          <div style={{fontSize:10,color:"#555",marginTop:4}}>{(DIFFICULTIES.find(d=>d.key===difficulty)||DIFFICULTIES[1]).label} · {fmt((DIFFICULTIES.find(d=>d.key===difficulty)||DIFFICULTIES[1]).budget)} starting budget</div>
        </div>
        {[
          { b:false, icon:"👁",  title:"VISIBLE MODE", desc:"Portfolio value, startup valuations, and progress bar visible throughout.", color:"#00ff64", sub:"Recommended for first timers" },
          { b:true,  icon:"🙈", title:"BLIND MODE",   desc:"No valuations shown. Portfolio value IS visible — you just don't know what companies are worth.", color:"#ff8844", sub:"For the brave" },
        ].map(d => (
          <button key={d.title} onClick={() => startGame(difficulty, d.b)}
            style={{...S.card(`${d.color}33`),cursor:"pointer",fontFamily:"inherit",color:"#ccddcc",textAlign:"left",width:"100%",marginBottom:12,transition:"all 0.2s"}}
            onMouseOver={e => e.currentTarget.style.borderColor = d.color+"88"}
            onMouseOut={e  => e.currentTarget.style.borderColor = d.color+"33"}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:8}}>
              <span style={{fontSize:24}}>{d.icon}</span>
              <div>
                <div style={{fontWeight:900,fontSize:13,color:d.color,letterSpacing:2}}>{d.title}</div>
                <div style={{fontSize:10,color:"#777",marginTop:2}}>{d.sub}</div>
              </div>
            </div>
            <div style={{fontSize:11,color:"#bbb",lineHeight:1.7}}>{d.desc}</div>
          </button>
        ))}
        <button onClick={() => setScreen("diffSelect")} style={{background:"transparent",border:"none",color:"#aaa",fontFamily:"inherit",fontSize:11,cursor:"pointer",letterSpacing:2}}>← BACK</button>
        <Copyright/>
      </div>
    </div>
  );

  // ─── GAME ─────────────────────────────────────────────────────────────────
  return (
    <div style={S.bg}><div style={S.grid}/><div style={S.scan}/>
      <div style={S.wrap}>
        <Header/>

        {/* ══ SPIN ══ */}
        {phase==="spin" && !showReveal && sOpts.length === 0 && (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:11,color:"#ccc",letterSpacing:3,marginBottom:16}}>SPIN TO SEE WHICH ERA YOU'RE INVESTING IN</div>
            <div style={{marginBottom:20}}>
              <SlotBox value={dEra} spinning={sSpin}/>
            </div>
            <button onClick={() => doSpin(false)} disabled={sSpin} style={S.btn(!sSpin)}>
              {sSpin ? "SPINNING..." : "SPIN FOR DEALS"}
            </button>
          </div>
        )}

        {/* ══ ERA REVEAL PAUSE ══ */}
        {showReveal && sEraKey && (() => {
          const era = ERA_POOLS[sEraKey];
          const isBull = era.bullish;
          const sentimentColor = isBull ? "#00ff64" : "#ff4444";
          return (
            <div style={{textAlign:"center",padding:"20px 0"}}>
              <div style={{fontSize:9,color:"#777",letterSpacing:4,marginBottom:16}}>ERA LANDED</div>
              <div style={{...S.card(`${era.color}44`),padding:"24px",textAlign:"center",marginBottom:0}}>
                <div style={{fontSize:24,fontWeight:900,color:era.color,marginBottom:8,textShadow:`0 0 20px ${era.color}66`}}>
                  {sEraKey}
                </div>
                <div style={{fontSize:13,color:"#ffd700",marginBottom:10}}>{era.years}</div>
                <div style={{fontSize:11,color:"#bbb",marginBottom:14}}>{era.desc}</div>
                <div style={{display:"inline-block",padding:"5px 16px",borderRadius:3,background:`${sentimentColor}18`,border:`1px solid ${sentimentColor}66`,fontSize:11,fontWeight:700,color:sentimentColor,letterSpacing:3}}>
                  {isBull ? "📈 " : "📉 "}{era.sentiment}
                </div>
              </div>
              <div style={{fontSize:10,color:"#555",marginTop:14,letterSpacing:2}}>Pulling deals from this era...</div>
            </div>
          );
        })()}

        {/* ══ PICK ══ */}
        {phase==="pick" && sOpts.length > 0 && currentEra && (
          <div>
            <div style={{...S.card(`${currentEra.color}33`),marginBottom:14,padding:"10px 14px"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:11,fontWeight:700,color:currentEra.color}}>{sEraKey} · {currentEra.years}</div>
                  <div style={{fontSize:10,color:"#bbb",marginTop:2}}>{currentEra.desc}</div>
                </div>
                <div style={{fontSize:10,fontWeight:700,color:currentEra.bullish?"#00ff64":"#ff4444",letterSpacing:1}}>
                  {currentEra.bullish?"📈":"📉"} {currentEra.sentiment}
                </div>
              </div>
            </div>

            {/* LONG / SHORT TOGGLE */}
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              <button onClick={() => setIsShort(false)} style={{flex:1,background:!isShort?"rgba(0,255,100,0.15)":"rgba(255,255,255,0.04)",border:`1px solid ${!isShort?"#00ff64":"#2a2a2a"}`,color:!isShort?"#00ff64":"#555",fontFamily:"inherit",fontSize:11,fontWeight:700,letterSpacing:2,padding:"10px",cursor:"pointer",borderRadius:3,transition:"all 0.15s"}}>
                📈 LONG
              </button>
              <button onClick={() => { if(shortsLeft > 0) setIsShort(true); }}
                style={{flex:1,background:isShort?"rgba(255,68,68,0.15)":shortsLeft===0?"rgba(255,255,255,0.02)":"rgba(255,255,255,0.04)",border:`1px solid ${isShort?"#ff4444":shortsLeft===0?"#1a1a1a":"#2a2a2a"}`,color:isShort?"#ff4444":shortsLeft===0?"#333":"#555",fontFamily:"inherit",fontSize:11,fontWeight:700,letterSpacing:2,padding:"10px",cursor:shortsLeft>0?"pointer":"not-allowed",borderRadius:3,transition:"all 0.15s"}}>
                📉 SHORT {shortsLeft===0?"(USED)":""}
              </button>
            </div>
            {isShort && shortsLeft > 0 && (
              <div style={{...S.card("rgba(255,68,68,0.1)"),marginBottom:10,padding:"8px 12px",fontSize:10,color:"#ff8844",lineHeight:1.7}}>
                ⚠ SHORT MODE · 1 PER GAME · You profit if the company fails. Lose if it succeeds. Max 4x gain.
              </div>
            )}

            <div style={{fontSize:10,color:"#bbb",letterSpacing:3,marginBottom:10}}>
              {sOpts.length} DEALS FROM THIS ERA — PICK ONE TO {isShort?"SHORT":"BACK"}
            </div>

            {sOpts.map(s => (
              <button key={s.name+s.year} onClick={() => handleSel(s)}
                style={{...S.card(sSel?.name===s.name&&sSel?.year===s.year?(isShort?"#ff4444":"#44ddff"):"rgba(255,255,255,0.07)"),width:"100%",cursor:"pointer",textAlign:"left",fontFamily:"inherit",color:"#ccddcc",transition:"all 0.15s",marginBottom:8}}>
                <div style={{display:"flex",alignItems:"flex-start",gap:12}}>
                  <span style={{fontSize:21,marginTop:2}}>{s.emoji}</span>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",justifyContent:"space-between"}}>
                      <div>
                        <div style={{fontWeight:900,fontSize:13,color:"#fff"}}>{s.name}</div>
                        <div style={{fontSize:9,color:"#888",marginTop:1}}>{s.stage} · {s.year}</div>
                      </div>
                      {!blind && (
                        <div style={{textAlign:"right"}}>
                          {isShort
                            ? <div style={{fontSize:10,color:"#ff4444",fontWeight:700}}>SHORT {s.shortMult}x</div>
                            : <div style={{textAlign:"right"}}>
                                <div style={{fontSize:9,color:"#555",letterSpacing:1,marginBottom:2}}>POTENTIAL</div>
                                <div style={{fontWeight:700,fontSize:10,color:
                                  s.risk==="EXTREME"?"#ff4444":
                                  s.risk==="HIGH"?"#ff8844":
                                  s.risk==="MEDIUM"?"#ffcc44":"#44ff88"
                                }}>
                                  {s.risk==="EXTREME"?"🎲 Boom or bust":
                                   s.risk==="HIGH"?"up to 25x":
                                   s.risk==="MEDIUM"?"up to 12x":"2x – 5x"}
                                </div>
                              </div>
                          }
                        </div>
                      )}
                    </div>
                    <div style={{fontSize:11,color:"#bbb",marginTop:7,lineHeight:1.6,fontStyle:"italic"}}>"{s.story}"</div>
                    <div style={{marginTop:7}}><RiskBadge level={s.risk}/></div>
                  </div>
                </div>
              </button>
            ))}

            {sSel && !sReveal && (
              <div style={{...S.card(`rgba(${isShort?"255,68,68":"68,221,255"},0.12)`),marginBottom:10}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{fontSize:9,color:"#aaa",letterSpacing:2}}>HOW MUCH TO {isShort?"SHORT":"INVEST"}?</div>
                  <div style={{fontSize:9,color:"#777"}}>PORTFOLIO: {fmt(trueVal)}</div>
                </div>
                <input type="range" min={500} max={Math.floor(trueVal)} step={Math.max(100,Math.floor(trueVal/200))}
                  value={sInvest} onChange={e => setSInvest(Number(e.target.value))}
                  style={{width:"100%",accentColor:isShort?"#ff4444":"#44ddff",marginBottom:8}}
                />
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontSize:20,fontWeight:900,color:isAllIn?"#ff8844":isShort?"#ff4444":"#44ddff"}}>{fmt(sInvest)}</div>
                  <div style={{fontSize:9,color:"#888"}}>{trueVal>0?((sInvest/trueVal)*100).toFixed(0):0}% of portfolio</div>
                </div>
                {isAllIn && (
                  <div style={{marginTop:8,padding:"8px 10px",background:"rgba(255,100,0,0.12)",border:"1px solid rgba(255,100,0,0.4)",borderRadius:3,fontSize:10,color:"#ff8844",lineHeight:1.7}}>
                    ⚠ Going ALL IN. If you win the game continues. Drop under $100K and it's over.
                  </div>
                )}
                <div style={{display:"flex",gap:6,marginTop:10}}>
                  {[0.25, 0.5, 0.75, 1].map(p => (
                    <button key={p} onClick={() => setSInvest(p===1 ? Math.floor(trueVal) : Math.floor(trueVal*p))}
                      style={{flex:1,background:p===1?"rgba(255,100,0,0.1)":"rgba(255,255,255,0.05)",border:`1px solid ${p===1?"rgba(255,100,0,0.3)":"#2a2a2a"}`,color:p===1?"#ff8844":"#aaa",fontFamily:"inherit",fontSize:9,padding:"7px 0",cursor:"pointer",borderRadius:2,letterSpacing:1}}>
                      {p===1?"ALL IN":`${p*100}%`}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {!sReveal && (
              <div style={{display:"flex",gap:8}}>
                <button onClick={confirmInvest} disabled={!sSel||sInvest<=0} style={{...S.btn(!!sSel&&sInvest>0,false),flex:1,background:!!sSel&&sInvest>0?(isShort?"#ff4444":"#00ff64"):"rgba(0,255,100,0.06)",color:!!sSel&&sInvest>0?"#000":"#555"}}>
                  {isAllIn ? (isShort?"💀 SHORT ALL IN":"💀 LONG ALL IN") : (isShort?"📉 PLACE SHORT":"WIRE THE MONEY")}
                </button>
                {reSpins > 0 && (
                  <button onClick={() => doSpin(true)} style={S.respin()}>🔄 RE-SPIN</button>
                )}
              </div>
            )}

            {sReveal && sResult && (
              <div style={{...S.card(`${sResult.pnl>=0?"#00ff64":"#ff4444"}33`),textAlign:"center"}}>
                <div style={{fontSize:26,marginBottom:5}}>{sResult.verdict.split(" ")[0]}</div>
                <div style={{fontSize:12,fontWeight:900,color:"#fff",letterSpacing:1,marginBottom:5}}>{sResult.verdict}</div>
                <div style={{fontSize:11,color:"#bbb",marginBottom:12,lineHeight:1.7}}>{sResult.outcome}</div>
                <div style={{display:"flex",justifyContent:"space-around",marginBottom:12}}>
                  {[
                    { l:isShort?"SHORTED":"INVESTED", v:fmt(isAllIn?trueVal:sInvest), c:"#888" },
                    { l:"RETURNED",  v:fmt(sResult.finalValue),            c:"#fff" },
                    { l:"MULTIPLE",  v:`${sResult.multiplier.toFixed(1)}x`,c:sResult.multiplier>=1?"#00ff64":"#ff4444" },
                  ].map(x => (
                    <div key={x.l}>
                      <div style={{fontSize:8,color:"#666",letterSpacing:2}}>{x.l}</div>
                      <div style={{fontWeight:700,color:x.c,fontSize:14}}>{x.v}</div>
                    </div>
                  ))}
                </div>
                <div style={{fontSize:22,fontWeight:900,color:sResult.pnl>=0?"#00ff64":"#ff4444",marginBottom:12}}>
                  {sResult.pnl>=0?"+":""}{fmt(sResult.pnl)}
                </div>
                <button onClick={bookResult} style={S.btn(true,true)}>BOOK RETURN →</button>
              </div>
            )}
          </div>
        )}

        {/* FINAL */}
        {phase==="final" && (() => {
          const tier = getTier(trueVal);
          const fc = pColor(trueVal);
          const isBil = trueVal >= 1e9;
          return (
            <div style={{textAlign:"center"}}>
              <div style={{...S.card(`${fc}33`),marginBottom:14,textAlign:"center",padding:"22px 16px",position:"relative",overflow:"visible"}}>
                {isBil && <Sparkles count={8}/>}
                <div style={{fontSize:38,marginBottom:6}}>{tier.emoji}</div>
                <div style={{fontSize:9,color:fc,letterSpacing:5,marginBottom:3}}>{tier.badge}</div>
                <div style={{fontSize:17,fontWeight:900,color:fc,marginBottom:8,textShadow:isBil?"0 0 22px rgba(255,215,0,0.6)":"none"}}>{tier.label}</div>
                <div style={{fontSize:34,fontWeight:900,marginBottom:8}}><AnimNum value={trueVal} duration={2500} color={fc}/></div>
                <div style={{fontSize:11,color:"#bbb",marginBottom:6,lineHeight:1.7}}>{tier.desc}<br/><em style={{color:"#888",fontSize:10}}>{tier.ref}</em></div>
                <div style={{fontSize:9,color:"#555"}}>
                  Started: <span style={{color:"#aaa"}}>{fmt(budget)}</span>{"  ·  "}
                  <span style={{color:trueVal>budget?"#00ff64":"#ff4444"}}>{trueVal>budget?"+":""}{((Math.max(trueVal,0)/budget-1)*100).toFixed(1)}% return</span>
                </div>
              </div>

              <div style={{...S.card("rgba(255,255,255,0.05)"),marginBottom:14,textAlign:"left"}}>
                <JourneyGraph snapshots={snapshots} budget={budget}/>
              </div>

              <div style={{...S.card("rgba(255,255,255,0.04)"),marginBottom:14,textAlign:"left"}}>
                <div style={{fontSize:9,color:"#777",letterSpacing:3,marginBottom:10}}>WHERE YOU LANDED</div>
                {TIERS.map(t => {
                  const isYou = t.badge === tier.badge;
                  return (
                    <div key={t.badge} style={{display:"flex",alignItems:"center",gap:10,padding:"5px 0",borderBottom:"1px solid rgba(255,255,255,0.04)",opacity:isYou?1:0.35}}>
                      <span style={{fontSize:13}}>{t.emoji}</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:11,fontWeight:isYou?900:400,color:isYou?t.color:"#777"}}>{t.badge}{isYou&&" ← YOU"}</div>
                        <div style={{fontSize:10,color:"#888"}}>{t.ref}</div>
                      </div>
                      <div style={{fontSize:9,color:"#555"}}>{t.min>=1e9?"$1B+":t.min>=1e8?"$100M+":t.min>=1e6?"$1M+":t.min>=1e5?"$100K+":"<$100K"}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{...S.card("rgba(255,255,255,0.04)"),marginBottom:14,textAlign:"left"}}>
                <Leaderboard playerVal={trueVal}/>
              </div>

              <div style={{textAlign:"left",marginBottom:18}}>
                <div style={{fontSize:9,color:"#666",letterSpacing:3,marginBottom:10}}>TRADE HISTORY</div>
                {portfolio.map((e,i) => (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                    <span style={{fontSize:15}}>{e.startup.emoji}</span>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:11,color:"#ddd"}}>
                        {e.isShort && <span style={{color:"#ff4444",marginRight:5,fontSize:9}}>SHORT</span>}
                        {e.startup.name}
                        <span style={{color:"#999",marginLeft:6,fontSize:9}}>{e.eraName}</span>
                      </div>
                      <div style={{color:"#aaa",fontSize:9}}>{fmt(e.cost)} · {e.multiplier.toFixed(2)}x</div>
                    </div>
                    <div style={{fontWeight:700,fontSize:11,color:e.pnl>=0?"#00ff64":"#ff4444"}}>{e.pnl>=0?"+":""}{fmt(e.pnl)}</div>
                  </div>
                ))}
              </div>

              <button onClick={() => {
                const msg = `I just finished with ${fmt(trueVal)} as a ${tier.label} on ${(difficulty||"medium").toUpperCase()} mode in ROAD TO A BILLION 🚀 Think you can hit $1B? Play: https://road-to-a-billion.vercel.app`;
                if (navigator.share) {
                  navigator.share({ text: msg }).catch(()=>{});
                } else {
                  navigator.clipboard.writeText(msg).then(() => alert("Result copied! Paste it anywhere 🔥")).catch(()=>{});
                }
              }} style={{width:"100%",background:"rgba(0,200,255,0.1)",border:"1px solid rgba(0,200,255,0.4)",color:"#00c8ff",fontFamily:"inherit",fontSize:11,fontWeight:700,letterSpacing:2,padding:"13px",cursor:"pointer",borderRadius:2,marginBottom:10}}>
                📤 SHARE YOUR RESULT
              </button>

              <div style={{display:"flex",gap:10}}>
                <button onClick={() => startGame(difficulty, blind)} style={{...S.btn(true),flex:1}}>PLAY AGAIN</button>
                <button onClick={() => setScreen("diffSelect")} style={{flex:1,background:"transparent",border:"1px solid #2a2a2a",color:"#666",fontFamily:"inherit",fontSize:10,fontWeight:700,letterSpacing:2,padding:"13px",cursor:"pointer",borderRadius:2}}>CHANGE DIFFICULTY</button>
              </div>
              <Copyright/>
            </div>
          );
        })()}
      </div>
    </div>
  );



