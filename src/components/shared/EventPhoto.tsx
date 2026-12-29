import React, { useEffect, useState } from 'react';

export interface EventPhotoProps {
  eventId: string;
  title: string;
  className?: string;
}

/**
 * 物理史历史事件高清档案图版：
 * 加载本地 public/media/events/<eventId>.jpg；若图片缺失则优雅静默隐藏。
 */
export const EventPhoto: React.FC<EventPhotoProps> = ({ eventId, title, className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [eventId]);

  if (failed) return null;

  return (
    <figure
      className={`m-0 overflow-hidden rounded-[4px] border ${className}`}
      style={{ borderColor: 'var(--hairline)', backgroundColor: 'var(--surface-2)' }}
    >
      <img
        src={`${import.meta.env.BASE_URL}media/events/${eventId}.jpg`}
        alt={title}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="block aspect-[16/10] w-full object-cover"
      />
    </figure>
  );
};

export default EventPhoto;
