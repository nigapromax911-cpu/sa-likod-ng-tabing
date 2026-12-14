import type { ArchiveSourceLink, CharacterBio, CharacterId, HistoricalArtifact } from '../types';

const asset = (file: string) => `${import.meta.env.BASE_URL}src/assets/images/${file}`;

export const STAGE_ASSETS = {
  curtainStage: asset('hero_curtain_manila_1797227550573.jpg'),
  ch01Tondo: asset('bg_ch01_tondo_home_1797228632473.jpg'),
  ch02Intramuros: asset('bg_ch02_intramuros_plaza_1797228634354.jpg'),
  ch03Lodge: asset('bg_ch03_katipunan_lodge_1797228632633.jpg'),
  ch04PugadLawin: asset('bg_ch04_pugadlawin_dusk_1797228633719.jpg'),
  ch05Press: asset('artifact_katipunan_press_1797227552112.jpg'),
  ch06Tejeros: asset('bg_ch06_tejeros_hall_1797228633765.jpg'),
  ch06Maragondon: asset('scene_maragondon_mist_1797227552951.jpg'),
  ch07Legacy: asset('bg_ch07_monument_dawn_1797228635319.jpg'),
  portraitBonifacio: asset('portrait_bonifacio_1797227548835.jpg'),
  portraitGregoria: asset('portrait_gregoria_1797227551844.jpg'),
  portraitJacinto: asset('portrait_jacinto_1797227550741.jpg'),
  portraitArellano: asset('portrait_arellano_1797235552977.jpg'),
  portraitDiwa: asset('portrait_diwa_1797235552637.jpg'),
  portraitPlata: asset('portrait_plata_1797235554880.jpg'),
  portraitArchivist: asset('portrait_archivist_1797235554453.jpg'),
} as const;

export const CHARACTERS: Record<CharacterId, CharacterBio> = {
  bonifacio: {
    id: 'bonifacio',
    name: 'Andrés Bonifacio y de Castro',
    title: 'Founder & Supremo of the Katipunan',
    era: '1863–1897',
    portraitUrl: STAGE_ASSETS.portraitBonifacio,
    silhouetteLabel: 'Tondo, Manila · Born 30 November 1863',
    accentHex: '#B18A50',
    background:
      'Born in Tondo, Manila to Santiago Bonifacio and Catalina de Castro. After his parents died while he was young, he worked as a commercial clerk, warehouse agent, and artisan to support his siblings while educating himself through books and theater.',
    personality:
      'Documented accounts describe him as literate, disciplined, earnest, and deeply committed to civic equality—capable of firm resolve as well as fierce debate.',
    relationships:
      'Husband of Gregoria de Jesús; close mentor and partner to Emilio Jacinto; co-founder alongside Deodato Arellano, Teodoro Plata, and Ladislao Diwa.',
    contribution:
      'Co-founded the Katipunan in July 1892, helped shape its clandestine expansion, contributed stirring Tagalog prose and poetry to Kalayaan, and led the outbreak of the 1896 Revolution.',
    events: [
      'Founding of the Katipunan (July 1892)',
      'Publication of Kalayaan (1896)',
      'August 1896 Uprising',
      'Tejeros Convention & Maragondon (1897)',
    ],
  },
  gregoria: {
    id: 'gregoria',
    name: 'Gregoria de Jesús',
    title: 'Lakambini of the Katipunan · Custodian of Records',
    era: '1875–1943',
    portraitUrl: STAGE_ASSETS.portraitGregoria,
    silhouetteLabel: 'Kalookan · Memoirist & Keeper of the Seal',
    accentHex: '#C2746A',
    background:
      'Born in Kalookan to a respected local family, she married Andrés Bonifacio in 1893 and soon became one of the key women entrusted with safeguarding the Katipunan’s seals, membership rolls, and secret papers.',
    personality:
      'Poised, resourceful, and unflinching under colonial raids; her later autobiography reveals acute emotional clarity paired with quiet endurance.',
    relationships:
      'Wife of Andrés Bonifacio; confidante of Katipunan officers and fellow women members in the movement’s auxiliary chapter.',
    contribution:
      'Protected clandestine documents during inspections, accompanied revolutionary camps across Luzon and Cavite, and left vital firsthand testimony of 1893–1897.',
    events: [
      'Women’s Auxiliary & Record Keeping (1893–1896)',
      'Evacuation during the August 1896 Raids',
      'Search & Testimony after Maragondon (1897)',
    ],
  },
  jacinto: {
    id: 'jacinto',
    name: 'Emilio Jacinto',
    title: 'Editor of Kalayaan & Author of the Kartilya',
    era: '1875–1899',
    portraitUrl: STAGE_ASSETS.portraitJacinto,
    silhouetteLabel: 'Trozo, Manila · Born 15 December 1875',
    accentHex: '#7D9AB2',
    background:
      'Born in Trozo, Manila, Jacinto studied law at the University of Santo Tomas before joining the Katipunan as a teenager and becoming its principal intellectual and editorial voice.',
    personality:
      'Articulate, principled, philosophically rigorous, and deeply concerned that revolutionary courage be anchored in moral discipline.',
    relationships:
      'Trusted advisor, secretary, and close friend of Andrés Bonifacio, who adopted Jacinto’s Kartilya as the society’s official ethical code.',
    contribution:
      'Wrote the Kartilya ng Katipunan, edited the revolutionary newspaper Kalayaan (1896), and commanded revolutionary forces in Laguna.',
    events: [
      'Authorship of the Kartilya ng Katipunan (c. 1894–1896)',
      'Printing of Kalayaan (March 1896)',
      'Laguna Campaigns (1896–1899)',
    ],
  },
  arellano: {
    id: 'arellano',
    name: 'Deodato Arellano',
    title: 'First President of the Katipunan Supreme Council',
    era: '1844–c. 1899',
    portraitUrl: STAGE_ASSETS.portraitArellano,
    silhouetteLabel: 'Bulacan & Manila · Propagandist & Organizer',
    accentHex: '#B18A50',
    background:
      'Brother-in-law of Marcelo H. del Pilar and an active member of the Manila Propaganda circle and La Liga Filipina before joining the founding night of the Katipunan.',
    personality:
      'Methodical, cautious, and experienced in organizational minutes, correspondence, and clandestine fundraising.',
    relationships:
      'Brother-in-law of Marcelo H. del Pilar; co-founder with Bonifacio, Plata, and Diwa in July 1892.',
    contribution:
      'Served as the first Supremo (President) of the Katipunan Supreme Council upon its founding in 1892 before leadership passed onward as the organization evolved.',
    events: ['Founding Meeting on Azcárraga Street (July 1892)', 'Early Supreme Council Structure'],
  },
  diwa: {
    id: 'diwa',
    name: 'Ladislao Diwa',
    title: 'Co-Founder & Early Strategist of the Triangle System',
    era: '1863–1930',
    portraitUrl: STAGE_ASSETS.portraitDiwa,
    silhouetteLabel: 'San Roque, Cavite · Born 27 June 1863',
    accentHex: '#94A69E',
    background:
      'A native of Cavite and law clerk who shared quarters and political discussions with Bonifacio and Teodoro Plata in Manila.',
    personality:
      'Calm, analytical, and focused on cellular secrecy and provincial recruitment networks.',
    relationships:
      'Roommate and co-founder alongside Teodoro Plata and Andrés Bonifacio.',
    contribution:
      'Helped organize the earliest recruitment cells of the Katipunan and later expanded the movement in Cavite and Pampanga.',
    events: ['Founding of the Katipunan (July 1892)', 'Provincial Expansion (1893–1896)'],
  },
  plata: {
    id: 'plata',
    name: 'Teodoro Plata',
    title: 'Co-Founder & First Secretary of the Katipunan',
    era: '1866–1897',
    portraitUrl: STAGE_ASSETS.portraitPlata,
    silhouetteLabel: 'Tondo, Manila · Court Clerk & Organizer',
    accentHex: '#A79784',
    background:
      'Born in Tondo, Plata worked as a court clerk in Mindoro and Manila and was cousin to Gregoria de Jesús.',
    personality:
      'Measured, detail-oriented, and keenly attentive to organizational timing and military readiness.',
    relationships:
      'Co-founder alongside Bonifacio and Diwa; later served in the August 1896 deliberations.',
    contribution:
      'Helped draft the early organizational structure of the secret society and served as its first Secretary before being captured and executed by Spanish authorities in 1897.',
    events: ['Founding Meeting (July 1892)', 'August 1896 Deliberations'],
  },
  archivist: {
    id: 'archivist',
    name: 'The Archivist',
    title: 'Historian’s Desk Guide',
    era: 'Historical Method',
    portraitUrl: STAGE_ASSETS.portraitArchivist,
    silhouetteLabel: 'Source Room & Evidence Verification',
    accentHex: '#D7C6A5',
    background:
      'A guide representing the discipline of archival inquiry—examining provenance, comparing eyewitness memoirs, and separating verified history from legend.',
    personality: 'Calm, fair-minded, and transparent about historical uncertainty.',
    relationships: 'Guides the visitor through primary documents and contested interpretations.',
    contribution:
      'Ensures reconstructed dialogue is never mistaken for verbatim primary quotation.',
    events: ['Every Chapter’s Source Desk', 'Chapter 08 Archive Room'],
  },
  narrator: {
    id: 'narrator',
    name: 'Narrator',
    title: 'Chronicle Voice',
    era: '1863–Present',
    silhouetteLabel: 'Stage Chronicle',
    accentHex: '#B18A50',
    background: 'The overarching narrative voice setting scene, atmosphere, and verified historical context.',
    personality: 'Evocative, measured, and grounded in documented chronology.',
    relationships: 'Connects scenes across Manila, Luzon, and Cavite.',
    contribution: 'Frames historical transitions and time passages.',
    events: ['All Eight Chapters'],
  },
};

export const ARTIFACTS: Record<string, HistoricalArtifact> = {
  'art-tondo-ledger': {
    id: 'art-tondo-ledger',
    title: 'Commercial Ledger & Theater Playbills',
    year: 'c. 1880s',
    provenanceClass: 'Artistic Reconstruction',
    category: 'Personal Item',
    previewImageUrl: STAGE_ASSETS.ch01Tondo,
    description:
      'A symbolic reconstruction representing Bonifacio’s working life as a clerk and agent for foreign commercial houses in Manila (including Fleming & Co. and Fressell & Co.), alongside his involvement in local Tagalog stage drama.',
    significance:
      'Challenges the simplified myth of Bonifacio as unlettered: his urban clerical employment and dramatic activities placed him directly inside Manila’s circulating print and civic world.',
    sourceNote: 'Biographical synthesis drawn from surviving testimonies and municipal accounts.',
  },
  'art-reading-folio': {
    id: 'art-reading-folio',
    title: 'Circulating Books & Reform Print Note',
    year: '1880s–1892',
    provenanceClass: 'Archival Reproduction',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch01Tondo,
    description:
      'Represents books and periodicals circulating in Manila during the late 19th century, including works by José Rizal (Noli Me Tángere, El Filibusterismo) and historical works debated among readers.',
    significance:
      'Demonstrates that political ideas crossed colonial boundaries through print—while reminding readers to verify exact reading lists against primary biographies rather than unverified internet lists.',
    sourceNote: 'Cross-checked against early 20th-century biographies of Bonifacio.',
  },
  'art-cedula-1884': {
    id: 'art-cedula-1884',
    title: 'Cédula Personal Tax Certificate',
    year: '1884–1896',
    provenanceClass: 'Archival Reproduction',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch02Intramuros,
    description:
      'In 1884, the Spanish colonial government replaced the centuries-old tribute system with the cédula personal—an obligatory identification and graduated tax paper carried by residents.',
    significance:
      'Because the cédula served as both tax receipt and travel/identity proof, tearing it during the August 1896 Cry became an unmistakable symbolic break with colonial subjecthood.',
    sourceNote: 'Spanish colonial administrative decree of 1884.',
  },
  'art-polo-order': {
    id: 'art-polo-order',
    title: 'Polo y Servicios Labor Ordinance Note',
    year: '19th Century',
    provenanceClass: 'Archival Reproduction',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch02Intramuros,
    description:
      'Compulsory labor obligations (polo y servicios) required male subjects to render public works unless exempted through payment (falla) or status, with enforcement varying by province and period.',
    significance:
      'Illustrates how unequal colonial exemptions and localized abuses generated everyday grievances across rural and urban communities.',
    sourceNote: '19th-century colonial municipal and provincial labor regulations.',
  },
  'art-katipunan-flag': {
    id: 'art-katipunan-flag',
    title: 'Early Katipunan Banner & Cipher Key',
    year: '1892–1897',
    provenanceClass: 'Archival Reproduction',
    category: 'Symbol',
    previewImageUrl: STAGE_ASSETS.ch03Lodge,
    description:
      'Early Katipunan banners featured deep red cloth symbolizing blood and courage with white initials (K.K.K.), alongside coded alphabets used to disguise correspondence between councils.',
    significance:
      'Visual emblems and ciphers forged collective identity while protecting members from colonial espionage.',
    sourceNote: 'NHCP & museum iconographic records of Katipunan flags (varying designs across councils).',
  },
  'art-kartilya': {
    id: 'art-kartilya',
    title: 'Kartilya ng Katipunan (Primer by Emilio Jacinto)',
    year: 'c. 1894–1896',
    provenanceClass: 'Original Historical Material',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch03Lodge,
    excerptTitle: 'Excerpt from the Kartilya ng Katipunan (Translated Context)',
    authenticExcerpt:
      '“Ang kabuhayang hindi ginugugol sa isang malaki at banal na kadahilanan ay kahoy na walang lilim, kundi damong makamandag.” — (A life not consecrated to a great and sacred cause is like a tree without shade, or a poisonous weed.)',
    description:
      'Authored by Emilio Jacinto, the Kartilya laid out fourteen ethical principles emphasizing human equality regardless of skin color or wealth, integrity of word, respect for women, and defense of the oppressed.',
    significance:
      'Bonifacio admired Jacinto’s Kartilya so deeply that he adopted it as the organization’s official primer over his own Decalogue. Attributing it accurately to Jacinto honors both figures.',
    sourceNote: 'Emilio Jacinto, Kartilya ng Katipunan (documented 1890s Katipunan primer).',
  },
  'art-cry-map': {
    id: 'art-cry-map',
    title: 'Caloocan–Balintawak–Pugad Lawin Route Map',
    year: 'August 1896',
    provenanceClass: 'Artistic Reconstruction',
    category: 'Map',
    previewImageUrl: STAGE_ASSETS.ch04PugadLawin,
    description:
      'Schematic reconstruction of the northern Manila outskirts where Katipunan leaders converged between 23 and 26 August 1896 after colonial authorities uncovered the secret society.',
    significance:
      'Eyewitnesses such as Pio Valenzuela, Guillermo Masangkay, and Santiago Alvarez left differing recollections of exact dates and sitios—showing why historians present the Cry transparently as an active scholarly debate.',
    sourceNote: 'Comparative historiography of August 1896 eyewitness testimonies.',
  },
  'art-martial-law': {
    id: 'art-martial-law',
    title: 'Proclamation of State of War (30 August 1896)',
    year: '30 August 1896',
    provenanceClass: 'Original Historical Material',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch04PugadLawin,
    description:
      'Governor-General Ramón Blanco declared a state of war in eight provinces—Manila, Cavite, Laguna, Batangas, Bulacan, Pampanga, Tarlac, and Nueva Ecija—immediately following initial clashes.',
    significance:
      'Confirms from colonial state records how rapidly the August 1896 uprising expanded beyond a localized incident.',
    sourceNote: 'Gaceta de Manila, 30 August 1896.',
  },
  'art-ang-dapat-mabatid': {
    id: 'art-ang-dapat-mabatid',
    title: 'Ang Dapat Mabatid ng mga Tagalog (Kalayaan)',
    year: '1896',
    provenanceClass: 'Original Historical Material',
    category: 'Newspaper',
    previewImageUrl: STAGE_ASSETS.ch05Press,
    excerptTitle: 'Authentic Tagalog Passage (Andrés Bonifacio, Kalayaan, 1896)',
    authenticExcerpt:
      '“Itong Katagalugan na pinamamahalaan ng unang panahon ng ating tunay na mga kababayan... ay nabubuhay sa lubos na kasaganaan, at kaginhawahan... Ano ang nakikita nating pagtupad sa kanilang kapangakuan?”',
    description:
      'Published in the sole circulated issue of Kalayaan (March 1896, bearing the decoy imprint "Yokohama"), Bonifacio’s essay framed pre-colonial prosperity, broken Spanish promises, and the moral duty to reclaim sovereignty.',
    significance:
      'Demonstrates Bonifacio’s mastery of persuasive Tagalog civic prose grounded in historical memory and shared dignity.',
    sourceNote: 'Preserved transcription of Kalayaan (March 1896); scholarly editions by Epifanio de los Santos & Teodoro Agoncillo.',
  },
  'art-pag-ibig': {
    id: 'art-pag-ibig',
    title: 'Pag-ibig sa Tinubuang Lupa',
    year: '1896',
    provenanceClass: 'Original Historical Material',
    category: 'Newspaper',
    previewImageUrl: STAGE_ASSETS.ch05Press,
    excerptTitle: 'Opening Stanza (Andrés Bonifacio, Kalayaan, 1896)',
    authenticExcerpt:
      '“Aling pag-ibig pa ang hihigit kaya / sa pagkadalisay at pagkadakila / gaya ng pag-ibig sa tinubuang lupa? / Aling pag-ibig pa? Wala na nga, wala.”',
    description:
      'Signed under Bonifacio’s Katipunan pen name "Agapito Bagumbayan," this poem appeared in Kalayaan and became one of the most enduring literary expressions of civic devotion in Philippine history.',
    significance:
      'Shows how revolutionary print blended poetry, ethics, and political awakening—while reminding scholars to cite verified early transcriptions rather than altered modern graphics.',
    sourceNote: 'Kalayaan (1896), under pen name Agapito Bagumbayan.',
  },
  'art-acta-tejeros': {
    id: 'art-acta-tejeros',
    title: 'Acta de Tejeros Protest Document',
    year: '23 March 1897',
    provenanceClass: 'Original Historical Material',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch06Tejeros,
    description:
      'Drafted the day after the contested 22 March 1897 Tejeros Convention in Cavite and signed by Bonifacio and forty-four supporters, citing irregular balloting and questioning the assembly’s legitimacy.',
    significance:
      'Key surviving primary record revealing the institutional crisis between the Manila-rooted Katipunan leadership and Cavite provincial factions.',
    sourceNote: 'Philippine Insurgent Records / National Historical Commission archives.',
  },
  'art-maragondon-record': {
    id: 'art-maragondon-record',
    title: '1897 Tribunal & Maragondon Dossier',
    year: 'April–May 1897',
    provenanceClass: 'Archival Reproduction',
    category: 'Document',
    previewImageUrl: STAGE_ASSETS.ch06Maragondon,
    description:
      'Surviving court-martial transcripts, letters, and later eyewitness accounts surrounding the arrest in Indang, trial in Maragondon, and execution of Andrés and Procopio Bonifacio on 10 May 1897.',
    significance:
      'Historians continue to evaluate the legality, political pressures, and conflicting testimonies of the 1897 tribunal—reminding us to face internal revolutionary fractures honestly.',
    sourceNote: 'Court-martial records & Gregoria de Jesús’s 1928 autobiographical notes.',
  },
  'art-bonifacio-day': {
    id: 'art-bonifacio-day',
    title: 'Act No. 2946 & Public Memory Studies',
    year: '1921–Present',
    provenanceClass: 'Archival Reproduction',
    category: 'Photograph',
    previewImageUrl: STAGE_ASSETS.ch07Legacy,
    description:
      'Enacted on 16 February 1921, Act No. 2946 designated 30 November—Bonifacio’s birth anniversary—as an annual national commemoration, alongside monuments such as the Caloocan Bonifacio Monument.',
    significance:
      'Shows how public commemoration preserves historical memory while inviting each generation to look beyond bronze monuments to the documented human story.',
    sourceNote: 'Philippine Legislature Act No. 2946 (1921).',
  },
};

export const ARCHIVE_SOURCES: ArchiveSourceLink[] = [
  {
    id: 'src-loc',
    institution: 'Library of Congress',
    title: 'Andrés Bonifacio & the Philippine Revolution Research Guide',
    materialType: 'Original Historical Material',
    description: 'Primary bibliographic guides, period broadsides, and digitized colonial holdings.',
    url: 'https://guides.loc.gov/',
  },
  {
    id: 'src-nhcp',
    institution: 'National Historical Commission of the Philippines',
    title: 'NHCP Shrines, Markers & Documentary Monographs',
    materialType: 'Original Historical Material',
    description: 'Official site records for Tondo, Pugad Lawin, Tejeros, and Maragondon.',
    url: 'https://nhcp.gov.ph/',
  },
  {
    id: 'src-ncca',
    institution: 'National Commission for Culture and the Arts',
    title: 'Philippine Revolution & Print Heritage Collections',
    materialType: 'Archival Reproduction',
    description: 'Curated historical essays on Bonifacio, Jacinto, and Gregoria de Jesús.',
    url: 'https://ncca.gov.ph/',
  },
  {
    id: 'src-gutenberg',
    institution: 'Project Gutenberg',
    title: 'Digitized 19th-Century Philippine Historical Editions',
    materialType: 'Archival Reproduction',
    description: 'Public-domain transcriptions and historical texts for cross-checking quotations.',
    url: 'https://www.gutenberg.org/',
  },
  {
    id: 'src-asj',
    institution: 'UP Asian Center',
    title: 'Asian Studies: Journal of Critical Perspectives on Asia',
    materialType: 'Scholarly Reference',
    description: 'Peer-reviewed scholarship on nineteenth-century Filipino society and nationalism.',
    url: 'https://asj.upd.edu.ph/',
  },
  {
    id: 'src-cup',
    institution: 'Cambridge University Press',
    title: 'Scholarship on Sovereignty & Revolution in the Colonial Philippines',
    materialType: 'Scholarly Reference',
    description: 'Comparative historiographical studies examining 1892–1898 political dynamics.',
    url: 'https://www.cambridge.org/',
  },
];
