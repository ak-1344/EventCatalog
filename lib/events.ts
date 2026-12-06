export type EventRecord = {
  id: string
  event_date: string
  event_time: string
  village_en: string
  village_hi: string
  person_incharge: string
  phone_numbers: string[]
  event_information: string
  additional_details: string
  created_at: string
  updated_at: string
}

const now = new Date().toISOString()

export const initialEvents: EventRecord[] = [
  { id: 'evt-001', event_date: '2025-11-14', event_time: '10:30', village_en: 'Sampla', village_hi: 'सांपला', person_incharge: 'Rajesh Kumar', phone_numbers: ['9876543210', '9876501234'], event_information: 'Annual community health camp with free check-ups, blood pressure screening and medicine distribution. ग्रामीणों को स्वास्थ्य के प्रति जागरूक किया गया।', additional_details: 'Organised with the district health team.', created_at: now, updated_at: now },
  { id: 'evt-002', event_date: '2025-10-02', event_time: '08:00', village_en: 'Kheri Sadh', village_hi: 'खेड़ी साध', person_incharge: 'Sunita Devi', phone_numbers: ['9812345678'], event_information: 'स्वच्छता अभियान और पौधारोपण कार्यक्रम। Volunteers planted 75 saplings around the school and village pond.', additional_details: 'Bring reusable gloves for the next drive.', created_at: now, updated_at: now },
  { id: 'evt-003', event_date: '2025-09-18', event_time: '16:00', village_en: 'Sampla', village_hi: 'सांपला', person_incharge: 'Amit Dahiya', phone_numbers: ['9896001122', '9810012345'], event_information: 'युवा खेल महोत्सव: कबड्डी, दौड़ और वॉलीबॉल प्रतियोगिताएं। Winners received certificates and sports kits.', additional_details: '', created_at: now, updated_at: now },
  { id: 'evt-004', event_date: '2025-08-15', event_time: '', village_en: 'Ismaila', village_hi: 'इस्माइला', person_incharge: 'Pooja Malik', phone_numbers: ['9896123456'], event_information: 'Independence Day celebration at the government school, followed by a cultural programme and community lunch.', additional_details: 'विद्यालय के प्रांगण में आयोजित।', created_at: now, updated_at: now },
  { id: 'evt-005', event_date: '2025-07-05', event_time: '11:00', village_en: 'Kheri Sadh', village_hi: 'खेड़ी साध', person_incharge: 'Vikas Hooda', phone_numbers: ['9811122233'], event_information: 'किसान जागरूकता बैठक। Experts shared information about soil health cards, crop rotation and water-saving irrigation.', additional_details: '', created_at: now, updated_at: now },
  { id: 'evt-006', event_date: '2025-06-21', event_time: '06:30', village_en: 'Kahni', village_hi: 'काहनी', person_incharge: 'Meena Rani', phone_numbers: ['9878901234', '9876540987'], event_information: 'International Yoga Day: सामूहिक योग सत्र और ध्यान अभ्यास में 120 ग्रामीणों ने भाग लिया।', additional_details: 'Open to all age groups.', created_at: now, updated_at: now },
  { id: 'evt-007', event_date: '2025-05-12', event_time: '14:30', village_en: 'Sampla', village_hi: 'सांपला', person_incharge: 'Deepak Singh', phone_numbers: ['9896112233'], event_information: 'Digital literacy workshop for senior citizens covering UPI safety, smartphone basics and online public services.', additional_details: 'Session notes are available at the panchayat office.', created_at: now, updated_at: now },
  { id: 'evt-008', event_date: '2025-04-22', event_time: '09:00', village_en: 'Ismaila', village_hi: 'इस्माइला', person_incharge: 'Kavita Sharma', phone_numbers: ['9812345000'], event_information: 'विश्व पृथ्वी दिवस पर तालाब की सफाई और स्थानीय पर्यावरण संरक्षण पर चर्चा। Children created posters for the community centre.', additional_details: '', created_at: now, updated_at: now },
  { id: 'evt-009', event_date: '2025-03-08', event_time: '12:00', village_en: 'Kahni', village_hi: 'काहनी', person_incharge: 'Suresh Dalal', phone_numbers: ['9876500001'], event_information: 'महिला दिवस समारोह एवं स्वयं सहायता समूहों के उत्पादों की प्रदर्शनी।', additional_details: 'Five local groups participated.', created_at: now, updated_at: now },
  { id: 'evt-010', event_date: '2025-02-26', event_time: '10:00', village_en: 'Garhi Sampla', village_hi: 'गढ़ी सांपला', person_incharge: 'Naveen Ahlawat', phone_numbers: ['9812345100', '9896123000'], event_information: 'Public information session on government welfare schemes and assistance with application forms.', additional_details: '', created_at: now, updated_at: now },
  { id: 'evt-011', event_date: '2025-01-26', event_time: '08:30', village_en: 'Garhi Sampla', village_hi: 'गढ़ी सांपला', person_incharge: 'Anita', phone_numbers: ['9876598765'], event_information: 'गणतंत्र दिवस कार्यक्रम और विद्यालय के विद्यार्थियों द्वारा सांस्कृतिक प्रस्तुतियां।', additional_details: 'Refreshments provided after the ceremony.', created_at: now, updated_at: now },
  { id: 'evt-012', event_date: '2024-12-10', event_time: '15:00', village_en: 'Kheri Sadh', village_hi: 'खेड़ी साध', person_incharge: 'Rohit', phone_numbers: ['9896010101'], event_information: 'Community meeting to discuss road repairs, street lighting and the winter water schedule.', additional_details: '', created_at: now, updated_at: now },
]

import Sanscript from '@indic-transliteration/sanscript'

export function transliterate(value: string, toHindi: boolean) {
  if (!value.trim()) return ''
  if (toHindi) {
    const exactNames: Record<string, string> = { sampla: 'सांपला' }
    const key = value.trim().toLocaleLowerCase()
    if (exactNames[key]) return exactNames[key]
    return Sanscript.t(value, 'itrans', 'devanagari')
  }
  return Sanscript.t(value, 'devanagari', 'iast').normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
}
