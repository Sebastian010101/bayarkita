/* Data simulasi BayarKita – semua hardcode, tanpa backend */
const billData = {
  pln: {
    "531200100101": {name:"Budi Santoso",addr:"Jl. Melati 12, Bandung",period:"Nov 2026",amount:245000,fine:0,due:"2026-12-20"},
    "531200100202": {name:"Siti Aminah",addr:"Jl. Kenanga 7, Jakarta",period:"Nov 2026",amount:512300,fine:12500,due:"2026-12-05"},
    "531200100303": {name:"Agus Wijaya",addr:"Perum Griya Asri B4, Depok",period:"Nov 2026",amount:178900,fine:0,due:"2026-12-20"},
    "531200100404": {name:"Dewi Lestari",addr:"Jl. Anggrek 3, Surabaya",period:"Okt–Nov 2026",amount:890000,fine:25000,due:"2026-11-30"},
    "531200100505": {name:"Rudi Hartono",addr:"Jl. Pahlawan 45, Medan",period:"Nov 2026",amount:320400,fine:0,due:"2026-12-22"}},
  pdam: {
    "770011223301": {name:"Ani Wulandari",addr:"Jl. Sudirman 9, Semarang",period:"Nov 2026",amount:96500,fine:0,due:"2026-12-15"},
    "770011223302": {name:"Hendra Gunawan",addr:"Jl. Diponegoro 21, Malang",period:"Nov 2026",amount:154200,fine:5000,due:"2026-12-10"},
    "770011223303": {name:"Maya Sari",addr:"Jl. Veteran 88, Makassar",period:"Nov 2026",amount:73800,fine:0,due:"2026-12-18"}},
  internet: {
    "880099001101": {name:"Fajar Nugroho",addr:"Paket 50 Mbps – IndiHome",period:"Des 2026",amount:385000,fine:0,due:"2026-12-25"},
    "880099001102": {name:"Lina Marlina",addr:"Paket 100 Mbps – Biznet",period:"Des 2026",amount:450000,fine:0,due:"2026-12-28"},
    "880099001103": {name:"Tono Prasetyo",addr:"Paket 30 Mbps – MyRepublic",period:"Nov 2026",amount:299000,fine:15000,due:"2026-12-01"}},
  seminar: {
    "SEMNAS2026A": {name:"Seminar Nasional AI 2026",addr:"Aula Utama, 10 Jan 2027",period:"Tiket Reguler",amount:75000,fine:0,due:"2027-01-05"},
    "WEBINAR26B1": {name:"Webinar Karier Digital",addr:"Zoom, 20 Des 2026",period:"Tiket Umum",amount:35000,fine:0,due:"2026-12-19"}}
};
const sppRaw = {
  "231011402866": {name:"Mahasiswa BayarKita",prodi:"Teknik Informatika",items:[
    ["Pendaftaran Semester Ganjil 2026/2027",500000,1],["SPP Cicilan ke-1",2500000,1],["SPP Cicilan ke-2",2500000,0],
    ["SPP Cicilan ke-3",2500000,0],["SPP Cicilan ke-4",2500000,0],["Praktikum Lab",750000,0],["Tagihan UTS",250000,0],["Tagihan UAS",250000,0]]},
  "202310001": {name:"Rizky Pratama",prodi:"Teknik Informatika",items:[
    ["Pendaftaran Semester Ganjil 2026/2027",500000,1],["SPP Cicilan ke-1",2500000,1],["SPP Cicilan ke-2",2500000,0],
    ["SPP Cicilan ke-3",2500000,0],["SPP Cicilan ke-4",2500000,0],["Praktikum Lab",750000,0],["Tagihan UTS",250000,0],["Tagihan UAS",250000,0]]},
  "202310002": {name:"Nadia Putri",prodi:"Sistem Informasi",items:[
    ["Pendaftaran Semester Ganjil 2026/2027",500000,1],["SPP Cicilan ke-1",2250000,1],["SPP Cicilan ke-2",2250000,1],
    ["SPP Cicilan ke-3",2250000,0],["SPP Cicilan ke-4",2250000,0],["Praktikum Lab",600000,0],["Tagihan UTS",250000,1]]},
  "202310003": {name:"Bagas Saputra",prodi:"Manajemen",items:[
    ["Pendaftaran Semester Ganjil 2026/2027",500000,0],["SPP Cicilan ke-1",2000000,0],["SPP Cicilan ke-2",2000000,0],
    ["SPP Cicilan ke-3",2000000,0],["SPP Cicilan ke-4",2000000,0],["Kegiatan Mahasiswa",300000,0],["Tagihan UTS",250000,0],["Tagihan UAS",250000,0]]}
};
// Bangun daftar cicilan + kode tagihan 15 digit
const spp = {};
Object.entries(sppRaw).forEach(([nim,s])=>{
  spp[nim] = {name:s.name,prodi:s.prodi,items:s.items.map((x,i)=>({
    id:i+1, kode:"9862489"+nim.slice(-4)+String(i+1).padStart(4,"0")+"3".repeat(0),
    desc:x[0], amount:x[1], status:x[2]?"paid":"unpaid", semester:"20252"}))};
});
spp["202310001"].items[6].kode = "986248962486438"; // contoh dari soal (Tagihan UTS)
const providers = [
  {id:"Telkomsel",c:"#e11d2e",p:["0811","0812","0813","0821","0822","0823","0851","0852","0853"]},
  {id:"XL Axiata",c:"#1e5bd8",p:["0817","0818","0819","0859","0877","0878"]},
  {id:"Indosat",c:"#e8b400",p:["0814","0815","0816","0855","0856","0857","0858"]},
  {id:"Tri",c:"#7c3aed",p:["0895","0896","0897","0898","0899"]},
  {id:"Smartfren",c:"#ea580c",p:["0881","0882","0883","0884","0885","0886","0887","0888","0889"]},
  {id:"Axis",c:"#9333ea",p:["0831","0832","0833","0838"]}];
const paketData = [
  {n:"Data 3 GB / 30 hari",price:35000},{n:"Data 8 GB / 30 hari",price:65000},
  {n:"Data 15 GB + Streaming",price:99000},{n:"Data 30 GB / 30 hari",price:149000}];
