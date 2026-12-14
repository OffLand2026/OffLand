/* Inselbewohner: die Figuren aus dem Figurenkonzept (Bolle, Wiebke, Tjark …).
   Gezeichnet in großen Koordinaten (Boden = 0, Kopf um y = -66); app.js skaliert sie auf Inselgröße.
   draw(f,opt) liefert {body, glow}: body bekommt in der App die Ankunfts-Filter (Smombie, Schatten),
   glow bleibt ungefiltert (Bildschirmlicht, Leuchtaugen, Regenwolke). */
(function(){
const eye=(x,y,s=1)=>`<ellipse cx="${x}" cy="${y}" rx="${4.2*s}" ry="${5.4*s}" fill="#1d1a24"/><circle cx="${x+1.5*s}" cy="${y-2*s}" r="${1.7*s}" fill="#fff"/>`;
const ear=(f,i)=>({round:`<circle cx="-24" cy="-88" r="10" fill="${f}"/><circle cx="24" cy="-88" r="10" fill="${f}"/><circle cx="-24" cy="-88" r="5" fill="${i}"/><circle cx="24" cy="-88" r="5" fill="${i}"/>`,
 pointy:`<path d="M-30 -78L-26 -108L-8 -92Z" fill="${f}"/><path d="M30 -78L26 -108L8 -92Z" fill="${f}"/><path d="M-25 -86L-24 -100L-15 -91Z" fill="${i}"/><path d="M25 -86L24 -100L15 -91Z" fill="${i}"/>`,
 long:`<ellipse cx="-12" cy="-110" rx="8" ry="24" fill="${f}" transform="rotate(-12 -12 -110)"/><ellipse cx="12" cy="-110" rx="8" ry="24" fill="${f}" transform="rotate(12 12 -110)"/><ellipse cx="-12" cy="-108" rx="4" ry="17" fill="${i}" transform="rotate(-12 -12 -108)"/><ellipse cx="12" cy="-108" rx="4" ry="17" fill="${i}" transform="rotate(12 12 -108)"/>`,
 small:`<circle cx="-25" cy="-84" r="7" fill="${f}"/><circle cx="25" cy="-84" r="7" fill="${f}"/>`});
const F=[
 {n:"Bolle",sp:"Igel · Gärtner",r:0,mood:"Schüchtern, treu, redet mit Pflanzen",item:"Kleine Gießkanne",find:"Erster guter Tag",bond:"Gießt heimlich deine Palme, wenn du am Handy bist. Bei 5 Herzen: „Die Palme hat jetzt deinen Namen. Hoffe, das ist okay.“",
  o:{fur:"#C8A27A",muz:"#F1DEC3",cloth:"#7FC57A",back:`<path d="M-34 -62l-12-8 8-6-12-10 12-2-6-14 14 4 0-14 12 8 6-12 8 12 10-8 2 14 14-4-6 14 12 2-12 10 8 6-12 8" fill="#7A5A44"/>`,
   top:`<ellipse cx="0" cy="-92" rx="38" ry="7" fill="#E8C66A"/><path d="M-20 -92q0-18 20-18t20 18z" fill="#F2D27E"/><path d="M-20 -95h40" stroke="#C25E3A" stroke-width="4"/>`,
   item:`<g transform="translate(30 -12)"><path d="M-6 -12h14l-2 14h-10z" fill="#7FC4FF"/><path d="M8 -9l10-6" stroke="#7FC4FF" stroke-width="3" stroke-linecap="round"/><path d="M-4 -12q5-8 10 0" stroke="#5E9BD0" stroke-width="2" fill="none"/></g>`}},
 {n:"Wiebke",sp:"Schaf · Bäckerin",r:0,mood:"Laut, herzlich, umarmt alle",item:"Frische Brezel",find:"3 gute Tage",bond:"Backt an deinem Geburtstag ein Brot in Inselform. Wenn du traurig bist, legt sie dir wortlos ein Stück hin.",
  o:{fur:"#FFF7EA",muz:"#F4D9C6",cloth:"#FF9C7A",hw:30,back:`<g fill="#F3EEE2">${[[-30,-74],[-24,-92],[-8,-100],[10,-100],[26,-92],[32,-74],[28,-58],[-28,-58]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13"/>`).join("")}</g>`,
   ears:`<ellipse cx="-34" cy="-70" rx="10" ry="5" fill="#E9CDB8" transform="rotate(-25 -34 -70)"/><ellipse cx="34" cy="-70" rx="10" ry="5" fill="#E9CDB8" transform="rotate(25 34 -70)"/>`,
   over:`<circle cx="-5" cy="-63" r="2" fill="#fff" opacity=".9"/>`,top:`<g fill="#fff">${[[-14,-94],[0,-98],[14,-94]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9"/>`).join("")}</g>`,
   item:`<g transform="translate(-30 -16)"><path d="M-9 0q-4-12 9-10q13-2 9 10q-6-6-9 0q-3-6-9 0z" fill="none" stroke="#C88A4A" stroke-width="5" stroke-linecap="round"/></g>`}},
 {n:"Tjark",sp:"Frosch · Pfadfinder",r:0,mood:"Neugierig, immer draußen",item:"Rotes Halstuch",find:"Erste Fokus-Bootsfahrt",bond:"Nimmt dich auf Erkundungstouren mit, wenn das Handy liegt. Zeigt dir später die Stelle, an der ihr euch kennengelernt habt.",
  o:{fur:"#8CCB6B",muz:"#CBE8A6",cloth:"#E8C66A",hw:34,hh:26,
   ears:`<circle cx="-15" cy="-88" r="11" fill="#8CCB6B"/><circle cx="15" cy="-88" r="11" fill="#8CCB6B"/>`,
   face:`${eye(-15,-88,1.1)}${eye(15,-88,1.1)}<path d="M-16 -60q16 12 32 0" stroke="#3E6B33" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
   chest:`<path d="M-15 -40l15 14 15-14z" fill="#E4573F"/>`}},
 {n:"Fiete",sp:"Robbe · Fischer",r:1,mood:"Ruhig, wortkarg, sehr loyal",item:"Angel mit Korken",find:"5 Fokus-Bootsfahrten",bond:"Fährt bei jeder Bootsfahrt mit. Bei 4 Herzen ritzt er eure Namen in den Steg.",
  o:{fur:"#9AA8BD",muz:"#D7DEE8",cloth:"#2F5D8A",hw:31,
   face:`${eye(-11,-68)}${eye(11,-68)}<ellipse cx="0" cy="-57" rx="14" ry="10" fill="#D7DEE8"/><ellipse cx="0" cy="-61" rx="4" ry="2.8" fill="#3a3040"/><path d="M-6 -57h-12M-6 -55l-11 3M6 -57h12M6 -55l11 3" stroke="#6F7C90" stroke-width="1.2"/>`,
   top:`<path d="M-26 -84q26-26 52 0z" fill="#E4573F"/><rect x="-28" y="-86" width="56" height="7" rx="3.5" fill="#C04633"/><circle cx="0" cy="-104" r="5" fill="#F3F1EA"/>`,
   item:`<g transform="translate(28 -14)"><path d="M0 0L26 -70" stroke="#8A5A3B" stroke-width="3" stroke-linecap="round"/><path d="M26 -70q8 30 2 52" stroke="#DDE" stroke-width="1" fill="none"/><circle cx="28" cy="-18" r="4" fill="#E4573F"/></g>`}},
 {n:"Juna",sp:"Fuchs · Sterndeuterin",r:1,mood:"Verträumt, klug, nachts wach",item:"Kleines Fernrohr",find:"Abends das Handy vor 22 Uhr weg",bond:"Benennt einen Stern nach dir, wenn du drei Abende früh offline warst. Zeigt ihn dir jede klare Nacht.",
  o:{fur:"#F08A4B",muz:"#FFF1E2",cloth:"#3D3270",ears:ear("#F08A4B","#FFD9BF").pointy,
   chest:`<path d="M-10 -32l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#FFD27A"/>`,
   item:`<g transform="translate(-30 -26) rotate(-30)"><rect x="-4" y="-22" width="8" height="24" rx="3" fill="#C9A86B"/><rect x="-5.5" y="-26" width="11" height="7" rx="2" fill="#8A6B3A"/></g>`}},
 {n:"Momo",sp:"Pinguin · Inselpost",r:1,mood:"Hektisch, liebt Klatsch",item:"Posttasche",find:"Eine Freundin einladen",bond:"Bringt Briefe der anderen Bewohner. Verliert ab und zu einen und sucht ihn panisch mit dir.",
  o:{fur:"#2A2D3E",muz:"#F3F1EA",cloth:"#2A2D3E",feet:"#FFB04A",hw:30,
   over:`<path d="M-22 -60q0-26 22-26t22 26q-4 18-22 18t-22-18z" fill="#F3F1EA"/>`,
   face:`${eye(-10,-66)}${eye(10,-66)}<path d="M-5 -58l5 6 5-6z" fill="#FFB04A"/>`,
   chest:`<ellipse cx="0" cy="-20" rx="12" ry="16" fill="#F3F1EA"/><path d="M-20 -38L22 -4" stroke="#8A5A3B" stroke-width="4"/><rect x="12" y="-16" width="18" height="14" rx="3" fill="#C88A4A"/><path d="M14 -12l7 5 7-5" stroke="#FFF1E2" stroke-width="1.5" fill="none"/>`}},
 {n:"Professor Kauz",sp:"Eule · Bibliothekar",r:2,mood:"Gelehrt, umständlich, insgeheim weich",item:"Runde Brille und Buch",find:"21 Tage Serie",bond:"Schreibt ein Buch über eure Insel, Kapitel für Kapitel. Bei 5 Herzen ist deins das Vorwort.",
  o:{fur:"#9C7A5B",muz:"#E9D6BA",cloth:"#5B4A8E",
   ears:`<path d="M-28 -84l-6-20 18 10z" fill="#7A5A44"/><path d="M28 -84l6-20-18 10z" fill="#7A5A44"/>`,
   face:`<circle cx="-12" cy="-67" r="11" fill="#E9D6BA"/><circle cx="12" cy="-67" r="11" fill="#E9D6BA"/>${eye(-12,-67)}${eye(12,-67)}<circle cx="-12" cy="-67" r="11.5" fill="none" stroke="#C9A86B" stroke-width="2.2"/><circle cx="12" cy="-67" r="11.5" fill="none" stroke="#C9A86B" stroke-width="2.2"/><path d="M-0.5 -67h1" stroke="#C9A86B" stroke-width="2.2"/><path d="M-4 -56l4 6 4-6z" fill="#E8A23A"/>`,
   item:`<g transform="translate(-28 -22) rotate(-10)"><rect x="-11" y="-14" width="22" height="18" rx="2" fill="#E4573F"/><rect x="-9" y="-12" width="18" height="14" fill="#FFF1E2"/><path d="M0 -12v14" stroke="#C04633" stroke-width="1.5"/></g>`}},
 {n:"Ottilie",sp:"Otter · Muschelsammlerin",r:2,mood:"Verspielt, sammelt alles Glänzende",item:"Muschelkette",find:"20 Strandgut-Funde",bond:"Schenkt dir ihre schönste Muschel, wenn du sie zum vierten Herz bringst. Danach sucht sie eine noch schönere.",
  o:{fur:"#8A5A3B",muz:"#E7C9A6",cloth:"#3FA7A0",ears:ear("#8A5A3B","#6E4630").small,
   chest:`<path d="M-14 -40q14 14 28 0" stroke="#F3F1EA" stroke-width="1.5" fill="none"/>${[-10,-3,4,11].map((x,i)=>`<path d="M${x-3} ${-35+Math.abs(i-1.5)*2}q3-6 6 0z" fill="${["#FFB3C7","#FFF1E2","#FFD27A","#FFB3C7"][i]}"/>`).join("")}`,
   item:`<g transform="translate(-30 -12)"><path d="M-8 0q8-18 16 0z" fill="#FFB3C7"/><path d="M-5 -2l5-12M0 -1v-13M5 -2l-5-12" stroke="#E58FA8" stroke-width="1.2"/></g>`}},
 {n:"Lumi",sp:"Mondhase · leuchtet nachts",r:3,mood:"Leise, rätselhaft, tröstet",item:"Laterne aus Mondlicht",find:"7 Nächte Handy ab 22 Uhr weg",bond:"Erscheint nur nachts. Bei 5 Herzen lässt sie deine Insel auch tagsüber ein wenig leuchten.",
  o:{fur:"#EDEBFF",muz:"#FFFFFF",cloth:"#8E7CF0",ears:ear("#EDEBFF","#FFC7DD").long,
   over:`<path d="M-4 -86a7 7 0 1 0 8 0a5 5 0 1 1-8 0z" fill="#FFD27A"/>`,
   item:`<g transform="translate(30 -18)"><path d="M0 -26v8" stroke="#C9A86B" stroke-width="2"/><rect x="-7" y="-18" width="14" height="18" rx="4" fill="#FFE7A3"/><circle cx="0" cy="-9" r="12" fill="#FFE7A3" opacity=".35"/></g>`},glow:"#B6A4FF"},
 {n:"Kapitän Brumm",sp:"Bär · Kapitän",r:3,mood:"Brummig, großes Herz, erzählt Seemannsgarn",item:"Kapitänsmütze und Steuerrad",find:"50 Fokus-Bootsfahrten",bond:"Lässt dich bei 4 Herzen ans Steuer. Seine Geschichten werden mit jedem Herz ein bisschen wahrer.",
  o:{fur:"#8A5A3B",muz:"#D9B48A",cloth:"#1E3F6E",ears:ear("#8A5A3B","#D9B48A").round,hw:34,
   top:`<path d="M-24 -88q24-20 48 0z" fill="#F3F1EA"/><rect x="-28" y="-90" width="56" height="8" rx="4" fill="#1E2030"/><circle cx="0" cy="-100" r="4" fill="#FFC85C"/>`,
   chest:`<circle cx="-6" cy="-30" r="2" fill="#FFC85C"/><circle cx="6" cy="-30" r="2" fill="#FFC85C"/><circle cx="-6" cy="-20" r="2" fill="#FFC85C"/><circle cx="6" cy="-20" r="2" fill="#FFC85C"/>`,
   item:`<g transform="translate(32 -22)"><circle r="12" fill="none" stroke="#C88A4A" stroke-width="3"/><circle r="3" fill="#C88A4A"/>${[0,45,90,135].map(a=>`<path d="M0 -16v32" stroke="#C88A4A" stroke-width="2.4" transform="rotate(${a})"/>`).join("")}</g>`},glow:"#FFC85C"},
 {n:"Nimbus",sp:"Wolkenwal · Himmelsbewohner",r:4,mood:"Uralt und zugleich ein Baby",item:"Regenbogen-Fontäne",find:"100 Tage Serie, nur einmal",bond:"Schwebt über deiner Insel und regnet nur, wenn die Palme Durst hat. Wer ihn hat, verliert ihn nie.",
  o:{noBody:true,fur:"#DDF2FF",hw:46,hh:30,
   back:`<path d="M40 -62q22-10 30-28q4 18-10 30q14 4 18 18q-18-6-34-6z" fill="#C7E7FF"/>`,
   face:`${eye(-14,-66)}${eye(8,-66)}<path d="M-6 -54q4 4 8 0" stroke="#4a3a60" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M-30 -52q30 18 60 0" fill="#fff" opacity=".7"/>`,
   top:`<path d="M-6 -96q-8-18 4-26M0 -96q0-20 10-24M6 -96q10-14 20-12" stroke-width="4" fill="none" stroke-linecap="round" stroke="url(#bwRb)"/>`},glow:"#FF8FD8"}
];
/* Gesichtsbausteine für die neuen Bewohner */
const eyes=(y=-68,d=11,s=1)=>eye(-d,y,s)+eye(d,y,s);
const smile=(y=-55,c="#4a3030")=>`<path d="M-5 ${y}q2.5 3 5 0q2.5 3 5 0" stroke="${c}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
const beak=(c="#FFB04A")=>`<path d="M-7 -60q7-5 14 0q-2 8-7 9q-5-1-7-9z" fill="${c}"/><path d="M-6 -58q6 3 12 0" stroke="#000" stroke-opacity=".2" stroke-width="1.2" fill="none"/>`;
const whisk=c=>`<path d="M-8 -58h-13M-8 -56l-12 4M8 -58h13M8 -56l12 4" stroke="${c}" stroke-width="1.2"/>`;
const F2=[
 {n:"Paule",sp:"Maus · Käsehändler",r:0,mood:"Schnell aufgeregt, rechnet gern",item:"Käseecke",find:"2 gute Tage hintereinander",bond:"Zählt mit dir die gesparten Minuten. Bei 3 Herzen: „Das sind schon 40 Stunden. Weißt du, wie viel Käse das ist?“",
  o:{fur:"#B9B4C7",muz:"#ECE8F4",cloth:"#FFC85C",ears:`<circle cx="-27" cy="-86" r="15" fill="#B9B4C7"/><circle cx="27" cy="-86" r="15" fill="#B9B4C7"/><circle cx="-27" cy="-86" r="9" fill="#FFC7DD"/><circle cx="27" cy="-86" r="9" fill="#FFC7DD"/>`,
   item:`<g transform="translate(30 -14)"><path d="M-11 4L11 -9L11 4Z" fill="#FFD27A"/><circle cx="5" cy="-1" r="2" fill="#E8B04A"/><circle cx="-1" cy="2" r="1.4" fill="#E8B04A"/></g>`}},
 {n:"Hedda",sp:"Ente · Wäscherin",r:0,mood:"Ordentlich, summt immer",item:"Wäschekorb",find:"Einen Tag unter dem Ziel",bond:"Hängt an guten Tagen Wäsche in deinen Lieblingsfarben auf. Bei 4 Herzen ist ein Pulli für dich dabei.",
  o:{fur:"#FFF7EA",cloth:"#7FC4FF",face:`${eyes(-70)}${beak()}`,top:`<path d="M-2 -95q4-12 10-8" stroke="#FFF7EA" stroke-width="5" fill="none" stroke-linecap="round"/>`,
   item:`<g transform="translate(-30 -10)"><path d="M-12 -10h24l-3 13h-18z" fill="#C88A4A"/><path d="M-10 -4h20M-9 1h18" stroke="#A06A3A" stroke-width="1.2"/><path d="M-8 -10q2-7 7-4q4-5 9 0" fill="#FF9C7A"/></g>`}},
 {n:"Knut",sp:"Maulwurf · Brunnenbauer",r:0,mood:"Kurzsichtig, gemütlich, gräbt nach Wasser",item:"Helm mit Lampe",find:"Erster Morgen ohne Handy",bond:"Gräbt einen Brunnen auf deiner Insel, ein Spatenstich pro guter Morgen. Wenn er Wasser findet, feiert er drei Tage.",
  o:{fur:"#4A4458",muz:"#6E6880",cloth:"#C88A4A",face:`${eyes(-68,11,.6)}<ellipse cx="0" cy="-58" rx="7" ry="5" fill="#FF8FA3"/>${smile(-51,"#2A2433")}`,
   top:`<path d="M-27 -86q27-26 54 0z" fill="#FFC85C"/><rect x="-29" y="-88" width="58" height="6" rx="3" fill="#E8A23A"/><circle cx="0" cy="-99" r="5.5" fill="#FFF1A8"/>`,
   item:`<g transform="translate(30 -8)"><path d="M0 0L6 -46" stroke="#8A5A3B" stroke-width="3" stroke-linecap="round"/><path d="M-6 -2h12l-2 12h-8z" fill="#9AA8BD"/></g>`}},
 {n:"Rieke",sp:"Huhn · Frühaufsteherin",r:0,mood:"Pünktlich, bestimmt, weckt alle",item:"Eierkorb",find:"Den Morgen-Check machen",bond:"Bringt dir jeden guten Morgen ein Frühstücksei. Bei 5 Herzen ist eins golden, und sie tut so, als wäre das normal.",
  o:{fur:"#FFFFFF",cloth:"#E4573F",top:`<path d="M-10 -93q-4-12 5-12q2-11 9-5q8-5 8 8q4 4 0 9z" fill="#E4573F"/>`,face:`${eyes()}<path d="M-5 -60l5 7 5-7z" fill="#FFB04A"/><ellipse cx="0" cy="-49" rx="3" ry="4.5" fill="#E4573F"/>`,
   item:`<g transform="translate(30 -12)"><path d="M-11 -8h22q0 12-11 12t-11-12z" fill="#C88A4A"/><ellipse cx="-4" cy="-9" rx="4" ry="5" fill="#FFF1E2"/><ellipse cx="4" cy="-10" rx="4" ry="5" fill="#F1DEC3"/></g>`}},
 {n:"Ole",sp:"Kaninchen · Möhrenbauer",r:0,mood:"Ruhig, bodenständig, gibt gern ab",item:"Latzhose und Möhre",find:"Eine Woche mit 5 guten Tagen",bond:"Pflanzt für jeden guten Tag eine Möhre. Am Ende der Woche lädt er alle zum Eintopf ein, und du sitzt neben ihm.",
  o:{fur:"#C8A27A",muz:"#F1DEC3",cloth:"#5E8FD0",ears:ear("#C8A27A","#FFC7DD").long,chest:`<path d="M-12 -40v14M12 -40v14" stroke="#3E6FA8" stroke-width="3"/><rect x="-12" y="-28" width="24" height="12" rx="3" fill="#3E6FA8"/>`,
   item:`<g transform="translate(30 -16) rotate(20)"><path d="M-4.5 -12h9L0 12Z" fill="#FF9C4A"/><path d="M-2 -12l-5-8M0 -12v-10M2 -12l5-8" stroke="#5FA864" stroke-width="2.6" stroke-linecap="round"/></g>`}},
 {n:"Smilla",sp:"Katze · Café-Besitzerin",r:0,mood:"Gelassen, ein bisschen eitel",item:"Dampfende Tasse",find:"Eine Inselminute machen",bond:"Hält dir einen Platz am Fenster frei. Ab 3 Herzen gibt es „deinen“ Kakao, ohne dass du bestellst.",
  o:{fur:"#9AA8BD",muz:"#EEF1F6",cloth:"#FF8FD8",ears:ear("#9AA8BD","#FFC7DD").pointy,face:`${eyes()}<ellipse cx="0" cy="-57" rx="13" ry="9" fill="#EEF1F6"/><path d="M-3 -61h6l-3 3z" fill="#FF8FA3"/>${smile(-55)}${whisk("#7A889C")}`,
   item:`<g transform="translate(30 -14)"><path d="M-8 -8h14v8q0 5-7 5t-7-5z" fill="#F3F1EA"/><path d="M6 -5q6 0 4 5-1 2-4 2" stroke="#F3F1EA" stroke-width="2" fill="none"/><path d="M-4 -12q-3-4 0-8M2 -12q-3-4 0-8" stroke="#F3F1EA" stroke-width="1.5" fill="none" opacity=".7"/></g>`}},
 {n:"Bodo",sp:"Schwein · Inselkoch",r:0,mood:"Genießer, tröstet mit Essen",item:"Kochmütze und Holzlöffel",find:"3 Tage Serie",bond:"Kocht an schweren Tagen dein Lieblingsessen. Bei 5 Herzen steht ein Gericht mit deinem Namen auf der Karte.",
  o:{fur:"#FFB8C6",cloth:"#F3F1EA",ears:`<path d="M-30 -80l-2-20 16 10z" fill="#FF9DB1"/><path d="M30 -80l2-20-16 10z" fill="#FF9DB1"/>`,face:`${eyes(-70)}<ellipse cx="0" cy="-58" rx="10" ry="7" fill="#FF9DB1"/><ellipse cx="-3.5" cy="-58" rx="1.8" ry="2.6" fill="#B05A70"/><ellipse cx="3.5" cy="-58" rx="1.8" ry="2.6" fill="#B05A70"/>`,
   top:`<g fill="#fff"><circle cx="-11" cy="-102" r="10"/><circle cx="11" cy="-102" r="10"/><circle cx="0" cy="-110" r="11"/><rect x="-17" y="-100" width="34" height="11" rx="2"/></g>`,
   chest:`<path d="M-12 -36h24v28h-24z" fill="#FF9C7A" opacity=".85"/>`,item:`<g transform="translate(30 -14)"><path d="M0 4L4 -30" stroke="#C88A4A" stroke-width="3" stroke-linecap="round"/><ellipse cx="5" cy="-34" rx="5" ry="7" fill="#C88A4A"/></g>`}},
 {n:"Pepe",sp:"Papagei · Musiker",r:1,mood:"Laut, fröhlich, wiederholt deine Sätze",item:"Ukulele",find:"Jemandem eine Insel-Postkarte schicken",bond:"Lernt ein Lied über deinen Tag. Bei 4 Herzen singt er es zur Begrüßung, falsch, aber mit Gefühl.",
  o:{fur:"#5FC46A",muz:"#B6E8A6",cloth:"#FFC85C",top:`<path d="M-4 -94q-8-16 2-22M3 -94q2-18 14-16" stroke="#E4573F" stroke-width="7" fill="none" stroke-linecap="round"/>`,
   face:`${eyes(-70)}<ellipse cx="-11" cy="-70" rx="8" ry="9" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><ellipse cx="11" cy="-70" rx="8" ry="9" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M-7 -61q7-7 14 0q0 11-7 13q-7-3-7-13z" fill="#FFD27A"/><path d="M-3 -52q3 3 6 0" stroke="#C9A040" stroke-width="1.4" fill="none"/>`,
   item:`<g transform="translate(-28 -18) rotate(-35)"><ellipse cx="0" cy="4" rx="9" ry="11" fill="#C88A4A"/><circle cx="0" cy="3" r="3" fill="#6E4630"/><rect x="-2" y="-26" width="4" height="22" fill="#8A5A3B"/></g>`}},
 {n:"Greta",sp:"Schildkröte · Uhrmacherin",r:1,mood:"Langsam, weise, nie in Eile",item:"Sanduhr",find:"Einen Tag ganz ohne Social Media",bond:"Repariert deine Uhr so, dass sie an guten Tagen langsamer tickt. „Zeit ist nicht weg, Liebes. Sie wartet.“",
  o:{fur:"#9CCB7A",muz:"#CBE8A6",cloth:"#6E8F3E",hh:28,chest:`<path d="M-8 -36l8-5 8 5v9l-8 5-8-5z M-17 -20l7-4 7 4v8l-7 4-7-4z M3 -20l7-4 7 4v8l-7 4-7-4z" fill="none" stroke="#C9E39B" stroke-width="1.6"/>`,
   top:`<path d="M-22 -88q22-16 44 0" stroke="#C9A86B" stroke-width="3" fill="none"/><circle cx="-12" cy="-80" r="8" fill="none" stroke="#C9A86B" stroke-width="2" opacity="0"/>`,
   item:`<g transform="translate(30 -14)"><rect x="-8" y="-20" width="16" height="3" fill="#8A5A3B"/><rect x="-8" y="2" width="16" height="3" fill="#8A5A3B"/><path d="M-6 -17h12l-6 9 6 10h-12l6-10z" fill="#DDF2FF" opacity=".8"/><path d="M-3 0h6l-3-5z" fill="#FFD27A"/></g>`}},
 {n:"Fips",sp:"Eichhörnchen · Bastlerin",r:1,mood:"Hibbelig, voller Ideen",item:"Schutzbrille und Schraubenschlüssel",find:"Ein Ausbauprojekt fertigstellen",bond:"Baut dir etwas aus Strandgut, jede Woche ein Teil. Bei 5 Herzen ist es ein kleines Boot mit deinem Namen.",
  o:{fur:"#D9783A",muz:"#FFE2C4",cloth:"#3FA7A0",back:`<path d="M14 -8q44-8 32-62q-8-30-30-18q16 22-8 44z" fill="#C8662E"/><path d="M30 -30q10-16 4-34" stroke="#FFE2C4" stroke-width="3" fill="none" opacity=".5"/>`,
   ears:`<path d="M-30 -80L-24 -108L-10 -90Z" fill="#D9783A"/><path d="M30 -80L24 -108L10 -90Z" fill="#D9783A"/><path d="M-24 -108l-3-8M24 -108l3-8" stroke="#C8662E" stroke-width="4" stroke-linecap="round"/>`,
   top:`<rect x="-30" y="-90" width="60" height="5" rx="2.5" fill="#3A3848"/><circle cx="-11" cy="-88" r="7" fill="#8FE3FF" stroke="#3A3848" stroke-width="2.4"/><circle cx="11" cy="-88" r="7" fill="#8FE3FF" stroke="#3A3848" stroke-width="2.4"/>`,
   item:`<g transform="translate(-30 -16) rotate(-25)"><rect x="-2" y="-6" width="4" height="22" rx="2" fill="#9AA8BD"/><path d="M-7 -12a7 7 0 1 0 14 0l-4 0 0 4h-6l0-4z" fill="#9AA8BD"/></g>`}},
 {n:"Mira",sp:"Waschbär · reisende Händlerin",r:1,mood:"Schlitzohrig, charmant, nur freitags da",item:"Großer Rucksack",find:"Kommt freitags, wenn die Woche gut war",bond:"Hebt dir immer ein seltenes Stück auf. Bei 4 Herzen verrät sie, wo sie den Rest der Woche ist.",
  o:{fur:"#8E8C9A",muz:"#EDEBF2",cloth:"#B5543A",ears:ear("#8E8C9A","#EDEBF2").small,back:`<rect x="-24" y="-46" width="48" height="40" rx="10" fill="#6E4630"/><rect x="-20" y="-58" width="40" height="14" rx="6" fill="#8A5A3B"/>`,
   face:`<path d="M-27 -72q13-10 27 0q14-10 27 0q-2 11-13 11q-9 0-14-5q-5 5-14 5q-11 0-13-11z" fill="#3A3848"/>${eyes(-68)}<ellipse cx="0" cy="-57" rx="13" ry="9" fill="#EDEBF2"/><ellipse cx="0" cy="-60" rx="3.6" ry="2.6" fill="#2A2433"/>${smile(-54)}`}},
 {n:"Hinnerk",sp:"Möwe · Hafenmeister",r:1,mood:"Korrekt, laut, heimlich sentimental",item:"Signalflagge",find:"10 Fokus-Bootsfahrten",bond:"Hisst eine Flagge, wenn du losfährst, und wartet am Steg, bis du zurück bist. Bei Seenot ruft er die anderen zusammen.",
  o:{fur:"#F3F1EA",cloth:"#2F5D8A",ears:"",top:`<path d="M-26 -86q26-18 52 0z" fill="#3A3848"/><rect x="-30" y="-88" width="40" height="6" rx="3" fill="#2A2433"/>`,
   face:`${eyes()}<path d="M-6 -60h12l-6 9z" fill="#FFD27A"/><circle cx="2" cy="-55" r="1.8" fill="#E4573F"/>`,over:`<path d="M-30 -60q-8 0-6 8M30 -60q8 0 6 8" stroke="#BFC3CF" stroke-width="5" stroke-linecap="round"/>`,
   item:`<g transform="translate(30 -12)"><path d="M0 0V-48" stroke="#8A5A3B" stroke-width="2.6"/><path d="M0 -48h18v14h-18z" fill="#FFC85C"/><path d="M0 -48l18 14M18 -48l-18 14" stroke="#E4573F" stroke-width="3"/></g>`}},
 {n:"Kiki",sp:"Koala · Schlafforscherin",r:2,mood:"Gähnt viel, weiß alles über Träume",item:"Schlafmütze und Kissen",find:"14 Nächte Schlafenszeit eingehalten",bond:"Schreibt deine Träume auf, wenn du ihr morgens davon erzählst. Bei 5 Herzen schenkt sie dir das Traumbuch.",
  o:{fur:"#A9AEBC",muz:"#E4E6EE",cloth:"#7FC4FF",ears:`<circle cx="-30" cy="-80" r="16" fill="#A9AEBC"/><circle cx="30" cy="-80" r="16" fill="#A9AEBC"/><circle cx="-30" cy="-80" r="9" fill="#F3F1EA"/><circle cx="30" cy="-80" r="9" fill="#F3F1EA"/>`,
   face:`<path d="M-16 -69q5 4 10 0M6 -69q5 4 10 0" stroke="#1d1a24" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-60" rx="6.5" ry="8" fill="#2A2D3E"/>${smile(-49)}`,
   top:`<path d="M-24 -88q10-30 40-24q8 2 14 16q-26-6-54 8z" fill="#5B4A8E"/><circle cx="32" cy="-96" r="5" fill="#FFD27A"/>`,
   item:`<g transform="translate(-30 -16)"><rect x="-12" y="-8" width="24" height="15" rx="6" fill="#F3F1EA"/><path d="M-6 0h12" stroke="#B6A4FF" stroke-width="1.5"/></g>`}},
 {n:"Amaru",sp:"Alpaka · Weber",r:2,mood:"Sanft, geduldig, spricht in Bildern",item:"Bunter Poncho und Wollknäuel",find:"30 Tage lang den Morgen-Check",bond:"Webt einen Teppich aus deinen Tagen, jeder gute Tag ist ein Streifen. Bei 5 Herzen liegt er vor deiner Hütte.",
  o:{fur:"#F5E6CC",muz:"#FFF6E6",cloth:"#E4573F",hh:32,ears:`<ellipse cx="-20" cy="-98" rx="5" ry="12" fill="#F5E6CC" transform="rotate(-15 -20 -98)"/><ellipse cx="20" cy="-98" rx="5" ry="12" fill="#F5E6CC" transform="rotate(15 20 -98)"/>`,
   top:`<g fill="#FFF6E6">${[-12,0,12].map(x=>`<circle cx="${x}" cy="-96" r="10"/>`).join("")}</g>`,
   chest:`<path d="M-19 -24h38M-19 -16h38" stroke="#FFC85C" stroke-width="3"/><path d="M-19 -32h38" stroke="#3FA7A0" stroke-width="3"/>`,
   item:`<g transform="translate(30 -10)"><circle r="8" fill="#B6A4FF"/><path d="M-6 -4q6 4 12 0M-6 2q6 4 12 0" stroke="#8E7CF0" stroke-width="1.4" fill="none"/></g>`}},
 {n:"Sepp",sp:"Dachs · Bergführer",r:2,mood:"Wortkarg, verlässlich, kennt jeden Pfad",item:"Hut mit Feder und Wanderstock",find:"Eine Woche jeden Tag draußen gewesen",bond:"Führt dich zum Gipfel der Insel, ein Stück pro guter Woche. Oben hat er eine Bank für euch beide gebaut.",
  o:{fur:"#9AA0A8",muz:"#F3F1EA",cloth:"#5FA864",over:`<path d="M-22 -86q-6 12-4 30M22 -86q6 12 4 30" stroke="#2A2D3E" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-5 -94q5-3 10 0l-1 34h-8z" fill="#F3F1EA"/>`,
   top:`<path d="M-24 -88q24-22 48 0z" fill="#3E6B33"/><rect x="-30" y="-90" width="60" height="6" rx="3" fill="#2E5226"/><path d="M14 -96q10-16 18-14" stroke="#E4573F" stroke-width="3" fill="none" stroke-linecap="round"/>`,
   item:`<g transform="translate(30 -4)"><path d="M0 4L4 -58" stroke="#8A5A3B" stroke-width="3.4" stroke-linecap="round"/></g>`}},
 {n:"Nala",sp:"Roter Panda · Teemeisterin",r:2,mood:"Achtsam, verschmitzt, liebt Regen",item:"Teeschale",find:"10 Inselminuten",bond:"Lädt dich zur Teezeremonie ein, sobald du das Handy weglegst. Bei 5 Herzen gibt es eine Teesorte, die nach deinem besten Tag benannt ist.",
  o:{fur:"#C8562E",muz:"#FFF1E2",cloth:"#3D3270",ears:ear("#C8562E","#FFF1E2").pointy,back:`<path d="M14 -10q30 0 34-30" stroke="#C8562E" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M26 -10l4-12M38 -20l6-8" stroke="#7A3218" stroke-width="5"/>`,
   over:`<ellipse cx="-14" cy="-80" rx="6" ry="3.5" fill="#FFF1E2"/><ellipse cx="14" cy="-80" rx="6" ry="3.5" fill="#FFF1E2"/>`,
   item:`<g transform="translate(-30 -14)"><path d="M-10 -6h20q-2 10-10 10t-10-10z" fill="#9FD9A0"/><path d="M-3 -10q-3-4 0-8M3 -10q-3-4 0-8" stroke="#F3F1EA" stroke-width="1.4" fill="none" opacity=".7"/></g>`}},
 {n:"Aurora",sp:"Polarfüchsin · bringt das Nordlicht",r:3,mood:"Kühl, elegant, taut langsam auf",item:"Schal aus Nordlicht",find:"Einen ganzen Monat unter dem Ziel",bond:"Malt nach jedem guten Monat ein Nordlicht über deine Insel. Bei 5 Herzen trägt es deine Farben.",
  o:{fur:"#F3F6FF",muz:"#FFFFFF",cloth:"#3D3270",ears:ear("#F3F6FF","#BFD8FF").pointy,chest:`<path d="M-20 -40q20 10 40 0" stroke="url(#bwAu)" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M14 -38q6 14 2 26" stroke="url(#bwAu)" stroke-width="6" fill="none" stroke-linecap="round"/>`,
   back:`<path d="M-60 -110q30 18 60 0t60 0" stroke="url(#bwAu)" stroke-width="8" fill="none" opacity=".55" stroke-linecap="round"/>`},glow:"#8FE3FF"},
 {n:"Fenja",sp:"Flamingo · Tänzerin",r:3,mood:"Dramatisch, warmherzig, steht gern auf einem Bein",item:"Blütenkranz",find:"Ein Tag mit 0 Unlocks",bond:"Tanzt bei Sonnenuntergang nur für dich, wenn der Tag gut war. Bei 5 Herzen bringt sie dir den Schritt bei.",
  o:{fur:"#FF9DB8",cloth:"#FFD27A",feet:"#E8758E",face:`${eyes(-72)}<path d="M-6 -62q6-4 12 0q2 8-2 14q-4 4-6-2z" fill="#FFF1E2"/><path d="M0 -52q1 6 -2 8q-3-2-2-6z" fill="#2A2D3E"/>`,
   top:`${[-22,-11,0,11,22].map((x,i)=>`<circle cx="${x}" cy="${-92+Math.abs(x)/4}" r="6" fill="${["#FFFFFF","#FFD27A","#FF8FD8","#FFD27A","#FFFFFF"][i]}"/>`).join("")}`,
   chest:`<path d="M-24 -14q24 12 48 0l-4 8q-20 8-40 0z" fill="#FFF1E2" opacity=".9"/>`},glow:"#FFC85C"},
 {n:"Okto",sp:"Krake · Leuchtturmwärter",r:3,mood:"Kann acht Dinge gleichzeitig, macht lieber eins",item:"Leuchtturm-Laterne",find:"Die Insel 7 Abende in Folge vor 22 Uhr zugemacht",bond:"Lässt den Leuchtturm für dich brennen, wenn du nachts das Handy weglegst. Bei 5 Herzen darfst du das Licht selbst anzünden.",
  o:{noBody:true,fur:"#B98AE0",muz:"#E2CCF5",hw:36,hh:34,back:`${[-30,-18,-6,6,18,30].map((x,i)=>`<path d="M${x} -40q${i%2?6:-6} 22 ${i<3?-10:10} 36" stroke="#A574D4" stroke-width="10" fill="none" stroke-linecap="round"/>`).join("")}`,
   face:`${eyes(-62)}${smile(-50,"#4A2A60")}`,top:`<path d="M-20 -94q20-14 40 0z" fill="#2F5D8A"/><rect x="-24" y="-96" width="48" height="6" rx="3" fill="#1E3F6E"/>`,
   item:`<g transform="translate(40 -30)"><path d="M0 -24v6" stroke="#C9A86B" stroke-width="2"/><rect x="-8" y="-18" width="16" height="20" rx="4" fill="#FFE7A3"/><circle cy="-8" r="16" fill="#FFE7A3" opacity=".3"/></g>`},glow:"#FFC85C"},
 {n:"Funke",sp:"Phönixküken · Morgenrot",r:4,mood:"Ungeduldig, mutig, glüht vor Freude",item:"Flammenschopf",find:"Nach einer gerissenen Serie wieder 30 Tage durchgehalten",bond:"Wenn deine Serie reißt, legt Funke ein Ei. Daraus schlüpft am nächsten guten Tag die halbe Serie wieder. Neuanfang statt Strafe.",
  o:{fur:"#FFB04A",muz:"#FFE2A0",cloth:"#E4573F",hw:30,face:`${eyes(-70)}<path d="M-5 -61l5 7 5-7z" fill="#E4573F"/>`,
   top:`<path d="M-10 -92q-8-20 4-30q0 12 6 14q0-18 12-24q-4 16 4 24q6-6 6-14q8 14-4 30z" fill="url(#bwFl)"/>`,
   back:`<path d="M-20 -30q-22-8-24-30q14 6 22 18z M20 -30q22-8 24-30q-14 6-22 18z" fill="#FF8A3A"/>`},glow:"#FF8FD8"},
 {n:"Perl",sp:"Seedrache · Hüterin des Riffs",r:4,mood:"Verspielt wie ein Welpe, alt wie das Meer",item:"Leuchtende Perle",find:"Alle Strandgut-Arten gesammelt",bond:"Taucht nur auf, wenn dein Strandgut-Album voll ist. Bei 5 Herzen zeigt sie dir das versunkene Dorf unter der Insel.",
  o:{fur:"#7FE0D0",muz:"#D2FBF4",cloth:"#3FA7A0",ears:`<path d="M-28 -78q-22-10-20-30q12 6 22 18z" fill="#4FB8B0"/><path d="M28 -78q22-10 20-30q-12 6-22 18z" fill="#4FB8B0"/>`,
   top:`<path d="M-8 -94l4-10 4 8 4-10 4 12" stroke="#4FB8B0" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
   item:`<g transform="translate(-30 -16)"><circle r="8" fill="#F3F1EA"/><circle r="14" fill="#DDF2FF" opacity=".3"/><circle cx="-2" cy="-3" r="2.5" fill="#fff"/></g>`},glow:"#8FE3FF"}
];

const ALL=F.concat(F2);
/* Augen je Figur, damit Gefühle und Leuchtaugen an der richtigen Stelle sitzen:
   ex/ey Position, es Größe, eb Farbe hinter den Augen, el/er für schiefe Augen (Nimbus) */
const EYE={Tjark:{ex:15,ey:-88,es:1.1},Momo:{ex:10,ey:-66,eb:"#F3F1EA"},"Professor Kauz":{ex:12,ey:-67,eb:"#E9D6BA"},
 Hedda:{ey:-70},Pepe:{ey:-70},Fenja:{ey:-72},Funke:{ey:-70},Okto:{ey:-62},Knut:{es:.6},Mira:{eb:"#3A3848"},Kiki:{ey:-69},
 Nimbus:{el:-14,er:8,ey:-66},Rieke:{},Smilla:{},Fiete:{},Hinnerk:{}};
const eyeOf=f=>{const e=EYE[f.n]||{};return {l:e.el!=null?e.el:-(e.ex||11),r:e.er!=null?e.er:(e.ex||11),y:e.ey||-68,s:e.es||1,b:e.eb||f.o.fur}};
const GRAD=`<defs><linearGradient id="bwRb" x1="0" x2="1"><stop offset="0" stop-color="#FF8FD8"/><stop offset=".5" stop-color="#FFD27A"/><stop offset="1" stop-color="#8FE3FF"/></linearGradient><linearGradient id="bwAu" x1="0" x2="1"><stop offset="0" stop-color="#9FF0A0"/><stop offset=".5" stop-color="#8FE3FF"/><stop offset="1" stop-color="#C29BFF"/></linearGradient><linearGradient id="bwFl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF8A3A"/><stop offset=".6" stop-color="#FFD27A"/><stop offset="1" stop-color="#FFF1A8"/></linearGradient></defs>`;
const L=(d,c="#4a3030",w=1.8)=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
/* Augen nach Gefühl: 4 strahlt · 3 zufrieden · 2 müde · 1 traurig · 0 zieht sich zurück */
function moodEyes(f,k,cov=true){const E=eyeOf(f), xs=[E.l,E.r], y=E.y, s=E.s;
 const cover=!cov?"":xs.map(x=>`<ellipse cx="${x}" cy="${y}" rx="${5.4*s}" ry="${6.6*s}" fill="${E.b}"/>`).join("");
 if(k===3) return "";
 const ink="#1d1a24";
 const e=k===4?xs.map(x=>L(`M${x-4*s} ${y+2*s}q${4*s} ${-7*s} ${8*s} 0`,ink,2.8*s)).join("")
  :k===2?xs.map(x=>`<ellipse cx="${x}" cy="${y+1.5*s}" rx="${4.2*s}" ry="${3*s}" fill="${ink}"/>${L(`M${x-6*s} ${y-1*s}h${12*s}`,ink,2.2*s)}`).join("")
  :k===0?xs.map(x=>L(`M${x-4*s} ${y}q${4*s} ${4*s} ${8*s} 0`,ink,2.6*s)).join("")
  :xs.map(x=>eye(x,y+2*s,s)).join("");
 const brow=k<=1?xs.map((x,i)=>L(`M${x+(i?7:-7)*s} ${y-7*s}l${(i?-8:8)*s} ${-4*s}`,"#4a3030",2*s)).join(""):"";
 const tear=k<=1?`<path d="M${E.l-8*s} ${y+5*s}q-3 5 0 7q3-2 0-7z" fill="#8FE3FF"/>${k===0?`<path d="M${E.r+8*s} ${y+5*s}q-3 5 0 7q3-2 0-7z" fill="#8FE3FF"/>`:""}`:"";
 return cover+e+brow+tear}
// Mund nach Gefühl, nur für Figuren mit Schnauze (ohne Schnabel und eigenes Gesicht)
const moodMouth=k=>k===4?`<path d="M-6 -55q6 7 12 0z" fill="#7A2032"/>`:k===2?L("M-3 -53.5h6",1.6):k<=1?L("M-5 -51.5q5-4.5 10 0","#4a3030",1.7):"";
function draw(f,opt){
  opt=opt||{}; const o=f.o, fu=o.fur, m=o.muz||fu, cl=opt.cloth||o.cloth, k=opt.mood;
  const up=opt.cheer;
  const arms=up?`<ellipse cx="-24" cy="-48" rx="6" ry="11" fill="${cl}" transform="rotate(-35 -24 -48)"/><circle cx="-31" cy="-58" r="5" fill="${fu}"/><ellipse cx="24" cy="-48" rx="6" ry="11" fill="${cl}" transform="rotate(35 24 -48)"/><circle cx="31" cy="-58" r="5" fill="${fu}"/>`
   :`<ellipse cx="-21" cy="-24" rx="6" ry="11" fill="${cl}" transform="rotate(18 -21 -24)"/><circle cx="-24" cy="-14" r="5" fill="${fu}"/><ellipse cx="21" cy="-24" rx="6" ry="11" fill="${cl}" transform="rotate(-18 21 -24)"/><circle cx="24" cy="-14" r="5" fill="${fu}"/>`;
  const body=o.noBody?"":`<ellipse cx="-9" cy="-3" rx="8" ry="4.5" fill="${o.feet||fu}"/><ellipse cx="9" cy="-3" rx="8" ry="4.5" fill="${o.feet||fu}"/>
   <path d="M-19 -6Q-22 -40 0 -42Q22 -40 19 -6Q0 2 -19 -6Z" fill="${cl}"/>${opt.pat||""}<path d="M-19 -6Q0 2 19 -6Q18 -1 0 1Q-18 -1 -19 -6Z" fill="#000" opacity=".12"/>
   ${o.chest||""}${opt.accBody||""}<g class="${up?"arms-up":"arms"}">${arms}</g>`;
  const plain=!o.face;   // Standardgesicht mit Schnauze
  let face;
  if(opt.blank) face=plain?`<ellipse cx="0" cy="-57" rx="15" ry="11" fill="${m}"/><ellipse cx="0" cy="-61" rx="3.4" ry="2.4" fill="#4a3030"/>`:"";
  else if(plain&&k!=null&&k!==3) face=`<ellipse cx="0" cy="-57" rx="15" ry="11" fill="${m}"/><ellipse cx="0" cy="-61" rx="3.4" ry="2.4" fill="#4a3030"/>`+moodEyes(f,k,false)+moodMouth(k);
  else face=(o.face||`${eye(-11,-68)}${eye(11,-68)}<ellipse cx="0" cy="-57" rx="15" ry="11" fill="${m}"/><ellipse cx="0" cy="-61" rx="3.4" ry="2.4" fill="#4a3030"/>${L("M-5 -55.5q2.5 3 5 0q2.5 3 5 0","#4a3030",1.6)}`)+(k!=null&&k!==3?moodEyes(f,k):"");
  const blush=o.noBlush?"":`<ellipse cx="-20" cy="-55" rx="5.5" ry="3.2" fill="#FF8FA3" opacity="${k===0?.3:.6}"/><ellipse cx="20" cy="-55" rx="5.5" ry="3.2" fill="#FF8FA3" opacity="${k===0?.3:.6}"/>`;
  const grad=/url\(#bw/.test(JSON.stringify(o))?GRAD:"";
  const out=`${grad}${o.back||""}${body}${o.ears||""}<ellipse cx="0" cy="-66" rx="${o.hw||32}" ry="${o.hh||30}" fill="${fu}"/><ellipse cx="-9" cy="-82" rx="10" ry="5" fill="#fff" opacity=".18"/>${o.over||""}${face}${blush}${opt.noTop?"":o.top||""}${opt.accHead||""}${opt.noItem?"":o.item||""}${opt.extra||""}`;
  return out}
/* Leuchten beim Ankommen: 0 Bildschirmlicht und Handy · 1 Leuchtaugen halb · 2 Leuchtaugen rund */
function glow(f,t,c){const E=eyeOf(f), xs=[E.l,E.r], y=E.y, s=E.s;
  if(t===0) return `<ellipse cx="0" cy="${y+10}" rx="26" ry="15" fill="#9CDCFF" opacity=".32"/>${xs.map(x=>L(`M${x-4*s} ${y+1}h${8*s}`,"#BFF0FF",3)).join("")}<rect x="-9" y="-40" width="18" height="24" rx="4" fill="#CFF3FF" opacity=".3"/><rect x="-6" y="-37" width="12" height="18" rx="2.5" fill="#CFF3FF"/>`;
  if(t===1) return xs.map(x=>`<path d="M${x-4*s} ${y}a${4*s} ${4*s} 0 0 0 ${8*s} 0z" fill="${c}"/>`).join("");
  if(t===2) return xs.map(x=>`<circle cx="${x}" cy="${y}" r="${6*s}" fill="${c}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${4.6*s}" fill="none" stroke="${c}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${2.2*s}" fill="#1d1a24"/>`).join("");
  return ""}
const rain=`<g transform="translate(4 -136)"><path d="M-22 6q-12 0-10-10q2-8 12-6q4-12 18-8q12-2 14 10q10 2 6 12z" fill="#8F93AE"/><path d="M-12 12l-3 8M0 12l-3 8M12 12l-3 8" stroke="#8FE3FF" stroke-width="2.4" stroke-linecap="round"/></g>`;
const RAR=["Gewöhnlich","Selten","Sehr selten","Legendär","Mythisch"];
window.OFFLAND_BEW={ALL,byName:n=>ALL.find(f=>f.n===n),draw,glow,rain,eyeOf,RAR,WEIGHT:[60,25,11,3.5,.5]};
})();
