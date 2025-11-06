import ImageUpload from './ImageUpload';
import { Field, Row, Section, inputBase, selectBase } from './FormParts';
import { Square, TicketIcon, UsersIcon, MapPin, Video } from 'lucide-react';
import { CATEGORIES, TICKET_OPTS, CAPACITY_OPTS } from './CreateEvent.utils';

const ICONS = { Ticket: TicketIcon, Category: Square, Capacity: UsersIcon };

export default function CreateEventForm({ f, setF, errors, uiDisabled, on, fetching, onSubmit, editing }) {
  const hasErrors = !!errors && Object.keys(errors).length > 0;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
      <div className="md:col-span-1 w-full md:sticky md:top-24 max-w-md">
        <ImageUpload uploadedImage={f.uploadedImage} setUploadedImage={u => setF(s => ({ ...s, uploadedImage: u }))} />
        {fetching && <p className="mt-2 text-sm text-white/60">Loading event...</p>}
        {errors?.uploadedImage && <p className="mt-2 text-xs text-red-400">{errors.uploadedImage}</p>}
      </div>

      <div className="md:col-span-2 w-full">
        <div className="space-y-6">
          <Field id="eventName" label="Event Name" type="text" value={f.eventName} onChange={on('eventName')} placeholder="Event Name" error={errors?.eventName} disabled={uiDisabled} maxLength={120} />

          <Section title="Date and Time">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field id="startDate" label="Start Date" type="date" value={f.startDate} onChange={on('startDate')} error={errors?.startDate} disabled={uiDisabled} />
              <Field id="startTime" label="Start Time" type="time" value={f.startTime} onChange={on('startTime')} error={errors?.startTime} disabled={uiDisabled} />
              <Field id="endDate" label="End Date" type="date" value={f.endDate} onChange={on('endDate')} error={errors?.endDate} disabled={uiDisabled} />
              <Field id="endTime" label="End Time" type="time" value={f.endTime} onChange={on('endTime')} error={errors?.endTime} disabled={uiDisabled} />
            </div>
          </Section>

          <Section title="Event Details">
            <div className="flex bg-white/10 rounded-lg p-1">
              <button
                onClick={() => !uiDisabled && setF(s => ({ ...s, locationType: 'physical' }))}
                disabled={uiDisabled}
                aria-disabled={uiDisabled}
                className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${f.locationType === 'physical' ? 'bg-purple-600 text-white' : 'text-gray-300'} ${uiDisabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <MapPin className="inline-block mr-2 h-4 w-4" /> Physical
              </button>
              <button
                onClick={() => !uiDisabled && setF(s => ({ ...s, locationType: 'virtual' }))}
                disabled={uiDisabled}
                aria-disabled={uiDisabled}
                className={`w-1/2 py-2 text-sm font-semibold rounded-md transition-colors ${f.locationType === 'virtual' ? 'bg-purple-600 text-white' : 'text-gray-300'} ${uiDisabled ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <Video className="inline-block mr-2 h-4 w-4" /> Virtual
              </button>
            </div>

            {f.locationType === 'physical' ? (
              <Field id="location" label="Location" type="text" value={f.location} onChange={on('location')} placeholder="Enter a physical address" error={errors?.location} disabled={uiDisabled} />
            ) : (
              <Field id="virtualLink" label="Virtual Link" type="text" value={f.location} onChange={on('location')} placeholder="e.g., https://meet.google.com/xyz" error={errors?.location} disabled={uiDisabled} />
            )}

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

            <Field id="description" label="Description" as="textarea" rows="4" value={f.description} onChange={on('description')} placeholder="Tell us about your event..." className="resize-none" disabled={uiDisabled} maxLength={1000} error={errors?.description} />
          </Section>

          <Section title="Event Options">
            <Row icon={<ICONS.Ticket className="h-5 w-5" />} label="Tickets">
              <select value={f.ticketType} onChange={on('ticketType')} className={selectBase} disabled={uiDisabled}>
                {TICKET_OPTS.map(([v, l]) => (
                  <option key={v} className="text-black" value={v}>
                    {l}
                  </option>
                ))}
              </select>
              {f.ticketType === 'paid' && (
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60">₹</span>
                  <input id="ticketPrice" type="number" min="0.01" step="0.01" value={f.ticketPrice} onChange={on('ticketPrice')} placeholder="0.00" className={`${inputBase} w-32 pl-6 pr-3 ${errors?.ticketPrice ? 'border-red-500 focus:ring-red-500' : ''}`} disabled={uiDisabled} />
                </div>
              )}
            </Row>
            {errors?.ticketPrice && <p className="mt-1 text-xs text-red-400">{errors.ticketPrice}</p>}

            <Row icon={<ICONS.Capacity className="h-5 w-5" />} label="Capacity">
              <select value={f.capacityType} onChange={on('capacityType')} className={selectBase} disabled={uiDisabled}>
                {CAPACITY_OPTS.map(([v, l]) => (
                  <option key={v} className="text-black" value={v}>
                    {l}
                  </option>
                ))}
              </select>
              {f.capacityType === 'limited' && (
                <input id="capacityValue" type="number" min="1" step="1" value={f.capacityValue} onChange={on('capacityValue')} placeholder="e.g., 100" className={`${inputBase} w-32 ${errors?.capacityValue ? 'border-red-500 focus:ring-red-500' : ''}`} disabled={uiDisabled} />
              )}
            </Row>
            {errors?.capacityValue && <p className="mt-1 text-xs text-red-400">{errors.capacityValue}</p>}

            <Row icon={<ICONS.Category className="h-5 w-5" />} label="Category">
              <select id="category" value={f.category} onChange={on('category')} className={`${selectBase} ml-auto ${errors?.category ? 'border-red-500 focus:ring-red-500' : ''}`} disabled={uiDisabled}>
                <option className="text-black" value="" disabled hidden>
                  Select category
                </option>
                {CATEGORIES.map(c => (
                  <option key={c} className="text-black" value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Row>
            {errors?.category && <p className="mt-1 text-xs text-red-400">{errors.category}</p>}
          </Section>

          {hasErrors && (
            <div role="alert" className="rounded-lg border border-red-400/40 bg-red-500/10 text-red-200 px-3 py-2 text-xs text-center">
              Please enter valid inputs and submit again.
            </div>
          )}

          <button disabled={uiDisabled} onClick={onSubmit} className={`w-full ${uiDisabled ? 'opacity-60 cursor-not-allowed' : ''} bg-accent text-white font-semibold py-2.5 rounded-lg hover:bg-[#900433] transition-colors focus:outline-none focus:ring-2 focus:ring-accent/60 focus:ring-offset-2 focus:ring-offset-[#26004d]`}>
            {editing ? 'Update Event' : 'Create Event'}
          </button>
        </div>
      </div>
    </div>
  );
}
