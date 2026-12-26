export const waLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

export const serviceMessage = (service: string) =>
  `Hello SR Events, I would like to enquire about ${service}. Please share the details.`;
