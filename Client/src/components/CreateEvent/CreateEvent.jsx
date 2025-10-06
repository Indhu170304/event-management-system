import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import OrgNav from '../OrganizerPage/OrgNav';
import ImageUpload from './ImageUpload';
import { Field, Row, Section, inputBase, selectBase } from './FormParts';
import SuccessModal from './SuccessModal';
import { useLocation, useNavigate } from 'react-router-dom';
import { Square, TicketIcon, UsersIcon, MapPin, Video } from 'lucide-react';

const ICONS = { Ticket: TicketIcon, Category: Square, Capacity: UsersIcon };
const CATEGORIES = ["Corporate & Business","Social","Educational","Entertainment & Arts","Cultural & Festival","Sports","Virtual"];
const TICKET_OPTS = [["free","Free"],["paid","Paid"]];
const CAPACITY_OPTS = [["unlimited","Unlimited"],["limited","Limited"]];
const DATE_TIME_FIELDS = [["Start Date","date","startDate"],["Start Time","time","startTime"],["End Date","date","endDate"],["End Time","time","endTime"]];

function CreateEvent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const editing = location.state?.mode === 'edit' && location.state?.event;
  const editEvent = location.state?.event;

  const [f, setF] = useState({ eventName: '', uploadedImage: null, startDate: '', startTime: '', endDate: '', endTime: '', location: '', description: '', ticketType: 'free', ticketPrice: '', capacityType: 'unlimited', capacityValue: '', category: '' });
  const on = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  const [ok, setOk] = useState(false);
  const [modalText, setModalText] = useState({ title: '', message: '' });

  useEffect(() => {
    if (editing) {
      const e = editEvent;
      setF({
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
        category: e.category || ''
      });
    }
  }, [editing, editEvent]);

  const submit = async () => {
    const payload = { ...f, 
        ticketPrice: f.ticketType === 'paid' && f.ticketPrice !== '' ? +f.ticketPrice : null, 
        capacityValue: f.capacityType === 'limited' && f.capacityValue !== '' ? +f.capacityValue : null, 
        organizerId: currentUser.id, 
        organizer: currentUser.username, 
        createdAt: editing ? editEvent.createdAt : new Date().toISOString() };
    delete payload.uploadedImage;
    try {
      if (editing) {
        const r = await fetch(`http://localhost:3001/events/${editEvent.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...editEvent, ...payload, eventName: f.eventName, imageData: f.uploadedImage }) });
        if (!r.ok) throw new Error();
        setModalText({ title: 'Event updated!', message: 'Your event has been updated successfully.' });
      } else {
        const r = await fetch('http://localhost:3001/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error();
        setModalText({ title: 'Event created!', message: 'Your event has been saved successfully.' });
      }
      setOk(true);
    } catch (e) {
      console.error('Save error', e);
      setModalText({ title: 'Error', message: 'Failed to save event.' });
      setOk(true);
    }
  };

  const closeModal = () => {
    setOk(false);
    if (editing) {
      navigate('/organizer');
    }
  };

  return (
    <div className="relative bg-[#1f0736] text-white min-h-screen font-sans overflow-hidden">
            <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
                <div className="absolute -top-20 -left-24 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(216,30,91,0.28),transparent_60%)] blur-[120px]"></div>
                <div className="absolute -bottom-32 -right-24 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_60%)] blur-[120px]"></div>
            </div>

            <div className="relative z-10">
                <OrgNav />

                <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                        <div className="md:col-span-1 w-full md:sticky md:top-24 max-w-md"><ImageUpload uploadedImage={f.uploadedImage} setUploadedImage={u => setF(s => ({ ...s, uploadedImage: u }))} /></div>

                        <div className="md:col-span-2 w-full">
                            <div className="space-y-6">
                                <input type="text" value={f.eventName} onChange={on('eventName')} placeholder="Event Name" className="w-full bg-transparent text-4xl font-bold focus:outline-none placeholder-white/40" />

                                <Section title="Date and Time">
                                    <div className="grid sm:grid-cols-2 gap-4">
                                        {DATE_TIME_FIELDS.map(([l, t, k]) => (
                                            <Field key={k} label={l} type={t} value={f[k]} onChange={on(k)} />
                                        ))}
                                    </div>
                                </Section>

                                <Section title="Event Details">
                                
                                    <div className="flex bg-white/10 rounded-lg p-1">
                                        <button
                                            onClick={() => setF(s => ({ ...s, locationType: 'physical' }))}
                                            className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${f.locationType === 'physical' ? 'bg-purple-600 text-white' : 'text-gray-300'}`}
                                        >
                                            <MapPin className="inline-block mr-2 h-4 w-4" /> Physical
                                        </button>
                                        <button
                                            onClick={() => setF(s => ({ ...s, locationType: 'virtual' }))}
                                            className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${f.locationType === 'virtual' ? 'bg-purple-600 text-white' : 'text-gray-300'}`}
                                        >
                                            <Video className="inline-block mr-2 h-4 w-4" /> Virtual
                                        </button>
                                    </div>

                                    {/* Conditional Input Field */}
                                    {f.locationType === 'physical' ? (
                                        <Field label="Location" type="text" value={f.location} onChange={on('location')} placeholder="Enter a physical address" />
                                    ) : (
                                        <Field label="Virtual Link" type="text" value={f.location} onChange={on('location')} placeholder="e.g., https://meet.google.com/xyz" />
                                    )}

                                    {/* Interactive Map for Physical Locations */}
                                    {f.locationType === 'physical' && f.location && (
                                        <div className="mt-4">
                                            <iframe
                                                title="Event Location"
                                                width="100%"
                                                height="250"
                                                loading="lazy"
                                                allowFullScreen
                                                className="rounded-lg border border-white/20"
                                                src={`https://maps.google.com/maps?q=${encodeURIComponent(f.location)}&output=embed`}
                                            ></iframe>
                                        </div>
                                    )}

                                    <Field label="Description" as="textarea" rows="4" value={f.description} onChange={on('description')} placeholder="Tell us about your event..." className="resize-none" />
                                </Section>

                                <Section title="Event Options">
                                    <Row icon={<ICONS.Ticket className="h-5 w-5" />} label="Tickets">
                                        <select value={f.ticketType} onChange={on('ticketType')} className={selectBase}>
                                            {TICKET_OPTS.map(([v, l]) => <option key={v} className="text-black" value={v}>{l}</option>)}
                                        </select>
                                        {f.ticketType === 'paid' && (
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60">₹</span>
                                                <input type="number" value={f.ticketPrice} onChange={on('ticketPrice')} placeholder="0.00" className={`${inputBase} w-32 pl-6 pr-3`} />
                                            </div>
                                        )}
                                    </Row>

                                    <Row icon={<ICONS.Capacity className="h-5 w-5" />} label="Capacity">
                                        <select value={f.capacityType} onChange={on('capacityType')} className={selectBase}>
                                            {CAPACITY_OPTS.map(([v, l]) => <option key={v} className="text-black" value={v}>{l}</option>)}
                                        </select>
                                        {f.capacityType === 'limited' && (
                                            <input type="number" value={f.capacityValue} onChange={on('capacityValue')} placeholder="e.g., 100" className={`${inputBase} w-32`} />
                                        )}
                                    </Row>

                                    <Row icon={<ICONS.Category className="h-5 w-5" />} label="Category">
                                        <select value={f.category} onChange={on('category')} className={`${selectBase} ml-auto`}>
                                            <option className="text-black" value="" disabled hidden>Select category</option>
                                            {CATEGORIES.map(c => <option key={c} className="text-black" value={c}>{c}</option>)}
                                        </select>
                                    </Row>
                                </Section>

                                <button onClick={submit} className="w-full bg-accent text-white font-semibold py-2.5 rounded-lg hover:bg-[#900433] transition-colors focus:outline-none focus:ring-2 focus:ring-accent/60 focus:ring-offset-2 focus:ring-offset-[#26004d]">{editing ? 'Update Event' : 'Create Event'}</button>
                            </div>
                        </div>
                    </div>
                </main>

                <SuccessModal open={ok} onClose={closeModal} title={modalText.title} message={modalText.message} />
            </div>
        </div>

  );
}

export default CreateEvent;
