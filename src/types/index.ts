// Tipos para informações de contato
export interface ContactInfo {
  whatsappNumber: string;
  whatsappFormatted: string;
  email: string;
  address: {
    street: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
}

// Tipos para links
export interface AppLinks {
  orderOnline: string;
  whatsappOrder: string;
  whatsappContact: string;
  instagram: string;
}

// Tipos para informações do negócio
export interface BusinessInfo {
  name: string;
  foundedYear: number;
  description: string;
  slogan: string;
}
