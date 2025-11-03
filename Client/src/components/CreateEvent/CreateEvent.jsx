import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import OrgNav from '../OrganizerPage/OrgNav';
import SuccessModal from './SuccessModal';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../../utils/api';
import CreateEventForm from './CreateEventForm';
import UnsavedChangesGuard from './UnsavedChangesGuard';
import { DEFAULT_FORM, mapEventToForm, pickComparable, validateForm, toPayload } from './CreateEvent.utils';

function CreateEvent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const { currentUser } = useAuth();
  const editing = !!id;
  const editEvent = location.state?.event;

  const [f, setF] = useState(DEFAULT_FORM);
  const on = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  const [ok, setOk] = useState(false);
  const [modalText, setModalText] = useState({ title: '', message: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [eventData, setEventData] = useState(null);
  const [success, setSuccess] = useState(false);
  const [fetching, setFetching] = useState(false);
  const initialFormRef = useRef(null);
  const skipPromptRef = useRef(false);

  const uiDisabled = fetching || saving;

  useEffect(() => {
    if (editing && editEvent) {
      const e = editEvent;
      setEventData(e);
      const mapped = mapEventToForm(e);
      setF(mapped);
      initialFormRef.current = mapped;
    } else if (!editing && !initialFormRef.current) {
      initialFormRef.current = DEFAULT_FORM;
    }
  }, [editing, editEvent]);

  useEffect(() => {
    if (!editing) return;
    let ignore = false;
    (async () => {
      try {
        setFetching(true);
        const { data } = await api.get(`/events/${id}`);
        if (ignore) return;
        setEventData(data);
        const mapped = mapEventToForm(data);
        setF(mapped);
        if (!initialFormRef.current) initialFormRef.current = mapped;
      } catch (e) {
        console.error('Failed to fetch event by id', e);
        setModalText({ title: 'Error', message: 'Failed to load event for editing.' });
        setOk(true);
      } finally {
        setFetching(false);
      }
    })();
    return () => { ignore = true; };
  }, [editing, id]);

  const dirty = useMemo(() => {
    if (!initialFormRef.current) return false;
    try { return JSON.stringify(pickComparable(f)) !== JSON.stringify(pickComparable(initialFormRef.current)); } catch { return false; }
  }, [f]);

  const validate = () => {
    const e = validateForm(f);
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    setSaving(true);
    const payload = toPayload(f, currentUser, editing ? (eventData?.createdAt ?? editEvent?.createdAt) : new Date().toISOString());
    try {
      if (editing) {
        const base = eventData || editEvent || {};
        const r = await api.put(`/events/${id}`, { ...base, ...payload, eventName: f.eventName, imageData: f.uploadedImage });
        if (r.status < 200 || r.status >= 300) throw new Error('Update failed');
        setModalText({ title: 'Event updated!', message: 'Your event has been updated successfully.' });
        setSuccess(true);
        setOk(true);
        skipPromptRef.current = true;
      } else {
        const r = await api.post('/events', { ...payload, eventName: f.eventName, imageData: f.uploadedImage });
        if (r.status < 200 || r.status >= 300) throw new Error('Create failed');
        setModalText({ title: 'Event created!', message: 'Your event has been saved successfully.' });
        setSuccess(true);
        setOk(true);
        skipPromptRef.current = true;
      }
    } catch (e) {
      console.error('Save error', e);
      const serverMsg = e?.response?.data?.message || (Array.isArray(e?.response?.data?.errors) ? e.response.data.errors.join(', ') : '') || e.message || 'Failed to save event.';
      setModalText({ title: 'Error', message: serverMsg });
      setSuccess(false);
      setOk(true);
    } finally {
      setSaving(false);
    }
  };

  const closeModal = () => {
    setOk(false);
    if (success) { setSuccess(false); navigate('/organizer'); }
  };

  return (
    <div className="relative bg-[#1f0736] text-white min-h-screen font-sans overflow-hidden" aria-busy={uiDisabled}>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-20 -left-24 h-[42rem] w-[42rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(216,30,91,0.28),transparent_60%)] blur-[120px]"></div>
        <div className="absolute -bottom-32 -right-24 h-[44rem] w-[44rem] rounded-full bg-[radial-gradient(circle_at_center,rgba(139,92,246,0.25),transparent_60%)] blur-[120px]"></div>
      </div>

      <div className="relative z-10">
        <OrgNav />
        <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
          <UnsavedChangesGuard active={dirty} skipRef={skipPromptRef} />
          <CreateEventForm
            f={f}
            setF={setF}
            errors={errors}
            uiDisabled={uiDisabled}
            on={on}
            fetching={fetching}
            onSubmit={submit}
            editing={editing}
          />
        </main>
        <SuccessModal open={ok} onClose={closeModal} title={modalText.title} message={modalText.message} />
      </div>
    </div>
  );
}

export default CreateEvent;
