# Understanding India

An open, sourced library about India in every aspect: the festivals and what they mean, food, clothing and crafts, languages and practices; the gods, philosophers, poets and fighters; the empires, invasions and the freedom struggle; and today's states, cities, industries, defence and politics.

Built from openly available sources (government records, census and survey data, encyclopaedias, books, archives) and open to anyone to add to. Its sister project is the [Bengaluru FEW-Nexus Model](https://github.com/lipikamallikarjuna/FEW-NexusModelBengaluru).

## Read it
- **As a website:** https://lipikamallikarjuna.github.io/UnderstandingIndia/ (updates automatically on every change).
- **On GitHub:** every entry is a plain text file in [`content/`](content/), readable right here.
- **On your own computer:** run `python3 tools/build.py`, then `cd site && python3 -m http.server 8000` and open http://localhost:8000.

The website opens on a **map of India**: click any state or union territory to see it at a glance, colour the map by region, year formed or how much has been written, and open a page for each state with everything about it grouped by theme. State boundaries are traced from the Survey of India's Political Map of India (January 2026); see `tools/map/`. There is also a **timeline**: an overview of every age, then six eras up close with each kingdom and turning point named, and the states' own histories at a switch, a page per theme and per entry (key facts, sources, related entries), search, and a **Help wanted** list.

## What's in it

| Theme | Folder | Examples so far |
|---|---|---|
| Land & people | `content/land-and-people/` | all 28 states and 8 UTs; Kannada, Tamil, Telugu, Dakhni, Gondi, Tulu, Konkani, Kodava, Malayalam, Sanskrit, Hindi; the communities of Karnataka, Tamil Nadu, Keralam, Andhra Pradesh and Telangana; Brahmi script |
| Traditions & culture | `content/traditions/` | what each festival means, its stories and rituals, and how it has changed; the Kumbh Mela; puja, the rites of a life, yoga, meditation, teacher and pupil; Diwali, Holi, Shivaratri, Janmashtami, Chhath, Dussehra, Sankranti, Pongal, Onam, Navaratri, Durga Puja, Mysuru Dasara, Bihu, Ugadi, Eid, Christmas, Gurpurab; saree, Mysore and Kanchipuram silk, Ilkal, Toda embroidery, khadi; Bharatanatyam, Yakshagana, Carnatic and Hindustani music; millets, ragi mudde, idli and dosa, Chettinad food; the food, dress, festivals, sacred places, arts and crafts of Keralam, from sadya and Theyyam to Kathakali and the Aranmula mirror; the food, cloth, festivals, temples, arts and crafts of Andhra Pradesh, from Tirumala and the Amaravati stupa to Kuchipudi, shadow puppets and Kondapalli toys; the food, cloth, festivals, temples, mosques, arts and crafts of Telangana, from haleem, ikat and Bathukamma to Ramappa, the Charminar, Gussadi and Cheriyal scrolls; the food, clothing and festivals of Maharashtra, from vada pav and Paithani to Ganeshotsav and the walk to Pandharpur, and its history, languages and people, from Dnyaneshwar and Malik Ambar to Tilak, Phule and the Dalit Panthers; keres, yoga; Shiva, Vishnu, Ganesha, Durga; six religious traditions |
| Philosophy & knowledge | `content/philosophy/` | the calendar, the stars, proverbs and where they come from, a guide to thinkers and poets; the Upanishads, Ramayana, Mahabharata, Panchatantra, Jataka tales; Vedanta, Bhagavad Gita, Thirukkural, Vachanas, Arthashastra, Indian mathematics, Ayurveda |
| History | `content/history/` | Indus Valley to the Republic; Mauryas, Guptas, Cholas, Delhi Sultanate, Vijayanagara, Mughals, Marathas; Karnataka, Tamil Nadu, Keralam, Andhra Pradesh and Telangana ruler by ruler, with the Nizams, the peasant war and 1948, from Muziris to the Gulf; how the first language state was made, and how it was divided; the Dravidian movement; from Bhimbetka and the sixteen great states through Nalanda, Harsha, the Palas, Konark, Tarain, the Ahoms and Panipat to the Company, the famines, the Sikh Empire, the Santhal Hool, Jallianwala Bagh, the Salt March and Quit India; Alexander, Ghazni, Plassey, 1857, Partition, the Emergency, 1991 |
| People | `content/people/` | the Buddha, Mahavira, Kabir, Mirabai, Tulsidas, Rahim, Kalidasa, Guru Nanak; Ashoka, Aryabhata, Shankaracharya, Basavanna, Kempegowda, Shivaji, Kittur Chennamma, Lakshmibai, Birsa Munda, Gandhi, Ambedkar, Nehru, Patel, Bose, Bhagat Singh, Tagore, Kuvempu, Akka Mahadevi, Rani Abbakka, Tipu Sultan, Andal, Rajaraja Chola, Velu Nachiyar, Bharati, Periyar, Narayana Guru, Ayyankali, Madhava, Ravi Varma, Basheer, Kamala Das, Gouri Amma, K.R. Narayanan, Annamacharya, Vemana, Alluri Sitarama Raju, Potti Sriramulu, Durgabai Deshmukh, N.T. Rama Rao, Jiddu Krishnamurti, Komaram Bheem, Chakali Ilamma, Pothana, the last Nizam, Sarojini Naidu, P.V. Narasimha Rao, Gaddar, Iyothee Thass, Kamaraj, Ramanujan, Raman, M.S. Subbulakshmi, Savitribai Phule, Visvesvaraya, Bhabha, Sarabhai, Kalam |
| Polity & politics | `content/polity/` | Constitution, how government is layered, Parliament, Election Commission, Supreme Court, NDA and INDIA bloc, twenty-two parties and the RSS, 2024 and 2026 elections, the Union, Karnataka, Tamil Nadu, Keralam, Andhra Pradesh, Telangana and Maharashtra governments, how politics works in each, and their leaders |
| Defence & security | `content/defence/` | Army, Navy, Air Force; 1947–48, 1962, 1965, 1971, Kargil, Operation Sindoor; Pokhran; missile programme |
| Economy & development | `content/economy-development/` | the economies of Karnataka, Tamil Nadu, Keralam, Andhra Pradesh and Telangana, sixty-five cities and districts, and industries from coffee, rubber, cashew and chilli to cars, steel, shrimp, knitwear, coal, vaccines, aircraft parts, ports and cinema; the Kaleshwaram river lift and the Hyderabad metro; IT services, Green Revolution, Operation Flood, ISRO, UPI |
| Society | `content/society/` | caste, reservation, Census 2027, the 2026 delimitation law; the caste surveys of Karnataka and Telangana, the Cauvery and Belagavi disputes, fishermen in the Palk Strait, honour killings, religious tension on the Karnataka coast, Sri Lankan Tamil refugees, kidney disease in Uddanam, the Krishna water dispute, the end of the Maoists in Telangana, fluoride in Nalgonda, Gulf workers, forest farming, Hyderabad's lakes |
| Current affairs | `content/current-affairs/` | monthly logs, starting with December 2026 |

## How reliable is it?
Each entry carries a status: **checked** against an official or primary source · **secondary** (encyclopaedias, news, books) · **to verify** (a draft or lead). Most entries start as *secondary* and get upgraded as they are checked. On politics and contested history, entries give each side's own account and keep fact and claim apart.

## Add to it
- **No coding:** use the [Suggest an entry](../../issues/new?template=1_add_entry.yml) or [Report a mistake](../../issues/new?template=2_correction.yml) forms.
- **Directly:** `python3 tools/build.py new festival navaratri "Navaratri"` creates a ready-to-fill file. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Folder layout
| Path | What |
|---|---|
| `content/<theme>/<topic>/<id>.md` | the entries (you can add sub-folders for deeper layers; the theme is the top folder, the type is in the file) |
| `schema/themes.json`, `schema/types.json` | the themes, entry types and the facts each type needs |
| `tools/build.py` | checks every entry and builds `site/data/library.json` (no packages to install) |
| `site/` | the website: plain HTML, CSS and JavaScript, no build step |
| `docs/` | roadmap, open questions, glossary, trusted sources |

## Licences
Copyright © 2026 Lipika Mallikarjuna. Code: Apache License 2.0 (`LICENSE`). Written content: CC BY-SA 4.0 (`LICENSE-CONTENT.md`). Sources keep their own licences; this library links to them and summarises rather than copying.
