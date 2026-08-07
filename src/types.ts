export interface Contact {
  id: number
  name: string
  email: string
  phone: string
}

export type ContactInput = Omit<Contact, 'id'>
