/**
 * Seed: Qashqadaryo viloyati qurilish materiallari korxonalari.
 * Manba: ishtrokchilar/9. Қашқадарё вил. ҚМ.pdf — "ochiq muloqot" ishtirokchilari (77 ta).
 * Idempotent: INN bo'yicha upsert qiladi.
 *
 * Ishga tushirish: npm run db:seed
 */
import { PrismaClient, MemberType, MemberStatus } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedRow {
  inn: string;
  district: string;
  company: string;
  product: string;
  director?: string;
  phone?: string;
}

// Telefonni +998XXXXXXXXX formatiga keltirish; ishonchsiz bo'lsa undefined
function normalizePhone(raw?: string): string | undefined {
  if (!raw) return undefined;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('998')) return `+${digits}`;
  if (digits.length === 9) return `+998${digits}`;
  return undefined; // 9,98E+11 kabi buzilgan qiymatlar
}

// Mahsulot turiga qarab a'zolik toifasi (heuristika)
const RAW_MATERIAL = [
  'микрокальцит',
  'мармар кукуни',
  'бўр',
  'табиий тош',
  'шағал',
  'гранит',
  'табиий қум',
  'пардозбоп',
  'гипс',
];

function inferType(company: string, product: string): MemberType {
  if (company.toUpperCase().includes('CONCH')) return MemberType.K; // Anchor/kuzatuvchi
  const p = product.toLowerCase();
  if (RAW_MATERIAL.some((k) => p.includes(k))) return MemberType.B; // Xom ashyo yetkazuvchi
  return MemberType.A; // Ishlab chiqaruvchi
}

const ROWS: SeedRow[] = [
  { inn: '310125985', district: "G'uzor", company: '"EURO HOUSE SHIFER" МЧЖ', product: 'Асбест маҳсулотлари', phone: '90-277-30-26' },
  { inn: '308506107', district: "G'uzor", company: '"BEJGANIK STROY-SERVIS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '99-560-77-80' },
  { inn: '206220302', district: "G'uzor", company: '"BILLUR SHODASI" МЧЖ', product: 'Ғиштлар, блоклар ва плиткалар', phone: '977471767' },
  { inn: '301988866', district: 'Kitob', company: '"SAFIT CARB" МЧЖ ҚК', product: 'Майдаланган мармар кукуни (микрокальцит)', director: 'Обидов Бахром', phone: '93-182-07-07' },
  { inn: '305215907', district: 'Kitob', company: '"XASANTEPA MEL SERVICE" XK', product: 'Микрокальцит', director: 'Жураев Зокир', phone: '91-214-00-81' },
  { inn: '310161429', district: 'Kitob', company: '"MICRO CALSIUM" МЧЖ', product: 'Микрокальцит', director: 'Муродов Ойбек', phone: '90-617-66-76' },
  { inn: '310989472', district: 'Kitob', company: '"SAMARKAND CALSITE STONE" МЧЖ', product: 'Микрокальцит', director: 'Эргашев Алишержон', phone: '97-897-10-00' },
  { inn: '306553264', district: 'Kitob', company: '"ABBOSXON BARAKA IMKON" МЧЖ', product: 'Микрокальцит', director: 'Худайберди', phone: '97-384-19-94' },
  { inn: '206467334', district: 'Kitob', company: '"TRANS AGRO QURILISH" ХК', product: 'Микрокальцит', director: 'Самиев Ғолиб', phone: '90-928-05-65' },
  { inn: '301532888', district: 'Kitob', company: '"NASRIYEV SHERMAT ZAYNIYEVICH" ОК', product: 'Микрокальцит', director: 'Насриев Шермат', phone: '91-532-05-47' },
  { inn: '305523982', district: 'Kitob', company: '"QARSHI CONCH CEMENT" МЧЖ ХК', product: 'Цемент', phone: '904410707' },
  { inn: '200694477', district: 'Kitob', company: '"KITOB TEMIR-BETON BUYUMLARI" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '972844600' },
  { inn: '309323113', district: 'Kitob', company: '"NEW MONOFFETTS CLASS" ХК', product: 'Лок-бўёқ маҳсулотлари', phone: '903582529' },
  { inn: '307673922', district: 'Kitob', company: '"SOFCARB" МЧЖ', product: 'Пардозбоп тошлар', phone: '974080809' },
  { inn: '306358751', district: 'Kitob', company: '"YUPITER KIFTI-OB" МЧЖ', product: 'Бўр', phone: '973891800' },
  { inn: '205245754', district: 'Kitob', company: '"XAYRABOD - SERVIS" МЧЖ', product: 'Пишиқ ғишт', phone: '973850005' },
  { inn: '307607314', district: 'Kitob', company: '"AXMEDOV SHUXRAT XURRAMOVICH" ХК', product: 'Бўр', phone: '975871573' },
  { inn: '309180894', district: 'Kitob', company: '"KITOB TOMB STONE" МЧЖ', product: 'Табиий тош маҳсулотлари', phone: '942988005' },
  { inn: '308478474', district: 'Kitob', company: '"JALOLOV ABBOSXON HAMZAYEVICH" МЧЖ', product: 'Бўр', phone: '943372111' },
  { inn: '301301479', district: 'Kitob', company: '"OMAD SERVIS QURILISH" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '973876750' },
  { inn: '307227011', district: 'Kitob', company: '"XFC MICRO CALSIT" МЧЖ', product: 'Бўр', phone: '909170021' },
  { inn: '303405703', district: 'Kitob', company: '"BILOLIDDIN XOLMAXMATOV" ХК', product: 'Гранит ва бошқа тошлар', phone: '904407077' },
  { inn: '303931294', district: 'Kitob', company: '"KITOB MIX" ХК', product: 'Бўр', phone: '906090066' },
  { inn: '308750754', district: 'Kitob', company: '"YANGIZAMON 777" ХК', product: 'Бетон ва бетон маҳсулотлари', phone: '979513001' },
  { inn: '308559294', district: 'Kitob', company: '"KIFTI-OB STAR GROUP" МЧЖ', product: 'Бўр', phone: '973849704' },
  { inn: '306716701', district: 'Kitob', company: '"RAMZIDDIN TUXTAYEV" ХК', product: 'Шағал ва қум маҳсулотлари', phone: '909397212' },
  { inn: '308417289', district: 'Kitob', company: '"KITOB MIKROKALSIT" ХК', product: 'Микрокальцит', phone: '975883778' },
  { inn: '203087422', district: 'Kitob', company: '"QURILISHSANOATXIZMAT" МЧЖ', product: 'Қуйиш учун тайёр бетон', phone: '972874711' },
  { inn: '200695752', district: 'Kitob', company: '"OZOD IMKON PLUS" МЧЖ', product: 'Бўр', phone: '907330355' },
  { inn: '307435860', district: 'Kitob', company: '"TADBIRKOR TARAQQIYOT BUNYODKORI" МЧЖ', product: 'Бўр', phone: '981430778' },
  { inn: '301461114', district: 'Kitob', company: '"SANGZAR INDUSTRY SERVIS" МЧЖ', product: 'Бўр', phone: '97-587-40-00' },
  { inn: '301426758', district: 'Kitob', company: '"SHAXOB NUR" МЧЖ', product: 'Пластмассадан эшиклар ва эшикларнинг остоналари, ойна ва ромлар', phone: '919503411' },
  { inn: '305925291', district: 'Kitob', company: '"BAXTI GROUP GLASS" ХК', product: 'Алюминдан буюмлар', phone: '973855801' },
  { inn: '303478794', district: 'Koson', company: '"MURODJON QODIROVICH" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '94-294-09-73' },
  { inn: '304883892', district: 'Qamashi', company: '"RAXMATILLAEVICH METAL SERVIS" МЧЖ', product: 'Легирланмаган пўлатдан профилланган (қиррали) листлар', phone: '972001000' },
  { inn: '200680179', district: 'Qamashi', company: '"QAMASHI ISHLAB CHIQARISH" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '987771992' },
  { inn: '305342590', district: 'Qamashi', company: '"IDEAL PALIMER PLAST" МЧЖ', product: 'Сантехника жихозлари', phone: '983353355' },
  { inn: '302376091', district: 'Qamashi', company: '"DAVR DAVRONI SAVDO" ХК', product: 'Алюминдан буюмлар', phone: '905171444' },
  { inn: '300573814', district: 'Qarshi tumani', company: '"EKSPRES TEMIR BETON SERVIS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '916436016' },
  { inn: '206242464', district: 'Qarshi tumani', company: '"PERSONAL QURILISH SAVDO" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '987773323' },
  { inn: '307449265', district: 'Qarshi tumani', company: '"NEATEST" МЧЖ', product: 'Алюминдан буюмлар', phone: '91-468-00-07' },
  { inn: '301820309', district: 'Qarshi tumani', company: '"SUXROBBEK-SAVDO LYUKS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари' },
  { inn: '306243365', district: 'Qarshi tumani', company: '"FARTUNE" ХК', product: 'Алюминдан буюмлар', phone: '906151313' },
  { inn: '204708066', district: 'Qarshi shahri', company: '"YANGI TURDAGI TEMIR BETON TEXNOLOGIYASI" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '752280022' },
  { inn: '306585257', district: 'Qarshi shahri', company: '"YEVRO PLAST PLYUS INVEST" МЧЖ', product: 'Пластмассадан Сантехника жихозлари', phone: '90-517-00-03' },
  { inn: '308771769', district: 'Qarshi shahri', company: '"MAXMUD SHAROFAT 777" ХК', product: 'Пластмассадан Сантехника жихозлари', phone: '931926666' },
  { inn: '302188634', district: 'Qarshi shahri', company: '"BUNYODKOR KAFOLAT SERVIS" МЧЖ', product: 'Пластмассадан Сантехника жихозлари', phone: '982759881' },
  { inn: '309385306', district: 'Qarshi shahri', company: '"ALPTOM" МЧЖ', product: 'Сэндвич панеллар', phone: '939309990' },
  { inn: '305451037', district: 'Qarshi shahri', company: '"AJD GOLDEN GRAIN" МЧЖ', product: 'Қуйиш учун тайёр бетон', phone: '99-666-15-11' },
  { inn: '300081153', district: 'Qarshi shahri', company: '"YABRUH-MEHRIGIYO" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '987775599' },
  { inn: '205301218', district: 'Qarshi shahri', company: '"NAXSHAB ANTIQA SAVDO" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '90-426-93-13' },
  { inn: '306577804', district: 'Qarshi shahri', company: '"GOLD ESFA" МЧЖ', product: 'Шағал ва қум маҳсулотлари', phone: '90-939-88-87' },
  { inn: '310023091', district: 'Qarshi shahri', company: '"QARSHI BETON KLASTER" МЧЖ', product: 'Қуйиш учун тайёр бетон', phone: '91-462-79-79' },
  { inn: '205930844', district: 'Qarshi shahri', company: '"UY-JOY QURILISH LYUKS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '339378188' },
  { inn: '305722086', district: 'Qarshi shahri', company: '"STANDART KAPITAL DIZAYN" МЧЖ', product: 'Пишиқ ғишт', phone: '97-519-19-19' },
  { inn: '205461731', district: 'Qarshi shahri', company: '"DRONGOTEMIR-BETON SERVIS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '97-310-29-91' },
  { inn: '200665773', district: 'Qarshi shahri', company: '"DAVR TEMIR-BETON SERVIS" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '91-465-55-55' },
  { inn: '306473910', district: 'Qarshi shahri', company: '"ASIAN PLASTIC PRODUCTS" МЧЖ', product: 'Пластмассадан Сантехника жихозлари' },
  { inn: '302593908', district: 'Qarshi shahri', company: '"ECO MEBEL" ХК', product: 'Алюминдан буюмлар', phone: '914673070' },
  { inn: '306190504', district: 'Qarshi shahri', company: '"SITI KARSHI" ХК', product: 'МДФ пилиталар', phone: '97-311-44-46' },
  { inn: '205241539', district: 'Qarshi shahri', company: '"ARAB QOVCHIN IQBOLI" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '97-382-87-37' },
  { inn: '310152479', district: 'Shahrisabz tumani', company: '"EXIM ASR GROUP" МЧЖ', product: 'Микрокальцит', director: 'Каримов Рустам', phone: '99-333-76-87' },
  { inn: '302318147', district: 'Shahrisabz tumani', company: '"SHAHRISABZ BUNYODKORI" МЧЖ', product: 'Табиий тош маҳсулотлари', phone: '91-954-82-88' },
  { inn: '305218919', district: 'Shahrisabz tumani', company: '"TOSH-QUM-KON" МЧЖ', product: 'Қуйиш учун тайёр бетон', phone: '983008436' },
  { inn: '306080142', district: 'Shahrisabz tumani', company: '"HAFIZOV HAMKORLIGI" ХК', product: 'Алюминдан буюмлар', phone: '973809409' },
  { inn: '302950383', district: 'Shahrisabz tumani', company: '"XISOR MAXSUS QURILISH INVEST" МЧЖ', product: 'Табиий тош маҳсулотлари', phone: '973853610' },
  { inn: '302771812', district: 'Shahrisabz tumani', company: '"KITOB SAVDO SERVIS" МЧЖ', product: 'Гипс ва гипс маҳсулотлари', phone: '99-112-31-19' },
  { inn: '303260656', district: 'Shahrisabz tumani', company: '"SARDOR TRANS YO`L QURILISH" ХК', product: 'Табиий қумлар', phone: '91-642-85-00' },
  { inn: '302147226', district: 'Shahrisabz tumani', company: '"VULQON ELEKTRON SANOAT QURILISH" МЧЖ', product: 'Пластмассадан Сантехника жихозлари', phone: '99-618-86-88' },
  { inn: '305211699', district: 'Shahrisabz tumani', company: '"KESH SIFAT G`ISHT" ХК', product: 'Ғиштлар, блоклар ва плиткалар', phone: '91-642-85-00' },
  { inn: '200705785', district: 'Shahrisabz tumani', company: '"SHAHRISABZ NORUDA MATERIALLARI" МЧЖ', product: 'Табиий тош маҳсулотлари', phone: '973844070' },
  { inn: '307602384', district: 'Shahrisabz shahri', company: '"AZIZBEK-SARDOR KAPITAL" ОК', product: 'Алюминдан буюмлар', phone: '97-951-54-35' },
  { inn: '309006467', district: 'Shahrisabz shahri', company: '"ORIENT-BETON" МЧЖ', product: 'Қуйиш учун тайёр бетон', phone: '90-946-05-42' },
  { inn: '304562342', district: 'Shahrisabz shahri', company: '"GISSAR TECHNOPARK" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '99-339-00-05' },
  { inn: '300908442', district: 'Shahrisabz shahri', company: '"LOCHIN-TIMSOLI" МЧЖ', product: 'Асфальт ишлаб чиқариш', phone: '973816740' },
  { inn: '206030056', district: 'Shahrisabz shahri', company: '"AZIZOV SHERZOD ABDUMANNONOVICH" МЧЖ', product: 'Бетон ва бетон маҳсулотлари', phone: '911914996' },
  { inn: '305316266', district: "Yakkabog'", company: '"ULUG\'BEK HAMKOR" ХК', product: 'Брусчатка, бардюр ва мармар тошлари', phone: '919508779' },
];

async function main() {
  console.log(`Seed boshlandi: ${ROWS.length} ta korxona...`);
  let created = 0;
  let updated = 0;

  for (const r of ROWS) {
    const phone = normalizePhone(r.phone);
    const data = {
      companyName: r.company,
      type: inferType(r.company, r.product),
      status: MemberStatus.ACTIVE,
      district: r.district,
      phone: phone ?? '',
      directorName: r.director ?? null,
      products: [r.product],
      joinedAt: new Date(),
    };

    const existing = await prisma.member.findUnique({ where: { inn: r.inn } });
    await prisma.member.upsert({
      where: { inn: r.inn },
      update: data,
      create: { inn: r.inn, ...data },
    });
    existing ? updated++ : created++;
  }

  console.log(`Seed tugadi. Yangi: ${created}, yangilangan: ${updated}.`);
}

main()
  .catch((e) => {
    console.error('Seed xatosi:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
