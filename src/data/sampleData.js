const users = [
  { id: 1, name: 'Olivia Chen', email: 'olivia.chen@example.com', role: 'Admin', active: true, joined: '2024-01-18T09:30:00Z', profile: { team: 'Platform', location: 'San Francisco' } },
  { id: 2, name: 'Marcus Johnson', email: 'marcus.j@example.com', role: 'Editor', active: true, joined: '2024-02-02T14:15:00Z', profile: { team: 'Design', location: 'New York' } },
  { id: 3, name: 'Ava Patel', email: 'ava.patel@example.com', role: 'Viewer', active: false, joined: '2024-03-11T11:00:00Z', profile: { team: 'Research', location: 'London' } },
  { id: 4, name: 'Noah Williams', email: 'noah.w@example.com', role: 'Editor', active: true, joined: '2024-04-27T16:45:00Z', profile: { team: 'Platform', location: 'Austin' } },
  { id: 5, name: 'Mia Garcia', email: 'mia.garcia@example.com', role: 'Admin', active: true, joined: '2024-05-09T08:20:00Z', profile: { team: 'Growth', location: 'Madrid' } },
  { id: 6, name: 'Ethan Kim', email: 'ethan.kim@example.com', role: 'Viewer', active: false, joined: '2024-06-14T12:05:00Z', profile: { team: 'Design', location: 'Seoul' } },
  { id: 7, name: 'Sofia Martinez', email: 'sofia.m@example.com', role: 'Editor', active: true, joined: '2024-07-22T10:10:00Z', profile: { team: 'Research', location: 'Mexico City' } },
  { id: 8, name: 'Liam Brown', email: 'liam.brown@example.com', role: 'Viewer', active: true, joined: '2024-08-03T17:35:00Z', profile: { team: 'Platform', location: 'Toronto' } },
]

const weather = [
  { date: '2024-08-01', city: 'Portland', temperature: 24.3, humidity: 62, conditions: 'Partly cloudy' },
  { date: '2024-08-02', city: 'Portland', temperature: 26.1, humidity: 57, conditions: 'Sunny' },
  { date: '2024-08-03', city: 'Portland', temperature: 23.8, humidity: 69, conditions: 'Light rain' },
  { date: '2024-08-04', city: 'Portland', temperature: 25.7, humidity: 60, conditions: 'Sunny' },
  { date: '2024-08-05', city: 'Portland', temperature: 27.2, humidity: 54, conditions: 'Clear' },
]

const repositories = [
  { id: 101, name: 'react', full_name: 'facebook/react', description: 'The library for web and native user interfaces.', stars: 229000, language: 'JavaScript', created_at: '2013-05-24T16:15:54Z' },
  { id: 102, name: 'vite', full_name: 'vitejs/vite', description: 'Next generation frontend tooling.', stars: 72000, language: 'TypeScript', created_at: '2020-04-20T15:19:46Z' },
  { id: 103, name: 'lucide', full_name: 'lucide-icons/lucide', description: 'Beautiful & consistent icon toolkit.', stars: 11000, language: 'TypeScript', created_at: '2022-10-10T12:30:00Z' },
  { id: 104, name: 'tailwindcss', full_name: 'tailwindlabs/tailwindcss', description: 'A utility-first CSS framework.', stars: 84000, language: 'TypeScript', created_at: '2017-11-01T20:06:45Z' },
]

const sales = [
  { quarter: 'Q1', region: 'North America', revenue: 128400, orders: 842, growth: 8.2 },
  { quarter: 'Q2', region: 'North America', revenue: 156200, orders: 967, growth: 12.4 },
  { quarter: 'Q3', region: 'North America', revenue: 148900, orders: 921, growth: 9.1 },
  { quarter: 'Q4', region: 'North America', revenue: 192600, orders: 1138, growth: 18.7 },
  { quarter: 'Q1', region: 'Europe', revenue: 98700, orders: 714, growth: 6.8 },
  { quarter: 'Q2', region: 'Europe', revenue: 112300, orders: 803, growth: 9.6 },
  { quarter: 'Q3', region: 'Europe', revenue: 119800, orders: 857, growth: 11.2 },
  { quarter: 'Q4', region: 'Europe', revenue: 145100, orders: 962, growth: 15.3 },
]

export const sampleData = {
  users: { label: 'Users list', value: users },
  weather: { label: 'Weather', value: weather },
  github: { label: 'GitHub repos', value: repositories },
  sales: { label: 'Sales data', value: sales },
}
