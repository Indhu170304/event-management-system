export const DEFAULT_FORM = {
  eventName: '',
  uploadedImage: null,
  startDate: '',
  startTime: '',
  endDate: '',
  endTime: '',
  location: '',
  description: '',
  ticketType: 'free',
  ticketPrice: '',
  capacityType: 'unlimited',
  capacityValue: '',
  category: '',
  locationType: 'physical',
};

export const mapEventToForm = (e = {}) => ({
  eventName: e.title || e.eventName || '',
  uploadedImage: e.imageUrl || e.imageData || null,
  startDate: e.startDate || '',
  startTime: e.startTime || '',
  endDate: e.endDate || '',
  endTime: e.endTime || '',
  location: e.location || '',
  description: e.description || '',
  ticketType: e.ticketPrice && e.ticketPrice > 0 ? 'paid' : 'free',
  ticketPrice: e.ticketPrice ?? '',
  capacityType: e.capacityValue ? 'limited' : 'unlimited',
  capacityValue: e.capacityValue ?? '',
  category: e.category || '',
  locationType: e.locationType || 'physical',
});

export const pickComparable = (o) => ({
  eventName: o.eventName,
  uploadedImage: o.uploadedImage,
  startDate: o.startDate,
  startTime: o.startTime,
  endDate: o.endDate,
  endTime: o.endTime,
  location: o.location,
  description: o.description,
  ticketType: o.ticketType,
  ticketPrice: o.ticketPrice,
  capacityType: o.capacityType,
  capacityValue: o.capacityValue,
  category: o.category,
  locationType: o.locationType,
});

export const validateForm = (f) => {
  const e = {};
  if (!f.uploadedImage) e.uploadedImage = 'Event image is required';
  if (!f.description?.trim()) e.description = 'Description is required';
  if (!f.eventName?.trim()) e.eventName = 'Event name is required';
  if (!f.startDate) e.startDate = 'Start date is required';
  if (!f.startTime) e.startTime = 'Start time is required';
  if (!f.endDate) e.endDate = 'End date is required';
  if (!f.endTime) e.endTime = 'End time is required';
  if (!f.category) e.category = 'Select a category';

  if (f.locationType === 'physical') {
    if (!f.location?.trim()) e.location = 'Location is required';
  } else {
    if (!f.location?.trim()) e.location = 'Virtual link is required';
    const urlOk = /^https?:\/\//i.test(f.location?.trim() || '');
    if (f.location && !urlOk) e.location = 'Enter a valid URL (http/https)';
  }

  if (f.ticketType === 'paid') {
    const price = Number(f.ticketPrice);
    if (!(price > 0)) e.ticketPrice = 'Enter a price > 0';
  }
  if (f.capacityType === 'limited') {
    const cap = Number(f.capacityValue);
    if (!(Number.isInteger(cap) && cap > 0)) e.capacityValue = 'Enter a whole number > 0';
  }

  if (f.startDate && f.startTime && f.endDate && f.endTime) {
    const start = new Date(`${f.startDate}T${f.startTime}`);
    const end = new Date(`${f.endDate}T${f.endTime}`);
    if (end < start) e.endTime = 'End must be after start';
    const now = new Date();
    if (start < now) e.startTime = 'Start must be in the future';
  }

  return e;
};

export const toPayload = (f, currentUser, createdAt) => {
  const payload = {
    ...f,
    ticketPrice: f.ticketType === 'paid' && f.ticketPrice !== '' ? +f.ticketPrice : null,
    capacityValue: f.capacityType === 'limited' && f.capacityValue !== '' ? +f.capacityValue : null,
    organizerId: currentUser?.id,
    organizer: currentUser?.username,
    createdAt,
  };
  delete payload.uploadedImage;
  return payload;
};
