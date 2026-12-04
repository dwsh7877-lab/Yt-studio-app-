import React, { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { VideoFormat } from '../types/studio';

export const StudioBrandMark: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const iconBox = size === 'sm' ? 'w-7 h-5 rounded-md' : 'w-8 h-[22px] rounded-[7px]';
  const textSize = size === 'sm' ? 'text-[19px]' : 'text-[22px]';
  const playSize = size === 'sm' ? 11 : 12;

  return (
    <div className="flex items-center gap-1.5 select-none shrink-0">
      <div
        className={`${iconBox} bg-[#FF0000] flex items-center justify-center shadow-sm`}
        aria-hidden="true"
      >
        <Play size={playSize} className="text-white fill-white ml-0.5" />
      </div>
      <span className={`${textSize} font-display font-bold tracking-tight text-white leading-none`}>
        Studio
      </span>
    </div>
  );
};

export const ChannelAvatar: React.FC<{
  name: string;
  avatarText: string;
  avatarBgColor: string;
  logoUrl: string;
  sizeClass?: string;
  textSizeClass?: string;
}> = ({
  name,
  avatarText,
  avatarBgColor,
  logoUrl,
  sizeClass = 'w-16 h-16',
  textSizeClass = 'text-2xl',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [logoUrl]);

  const initial = (avatarText || name || 'C').trim().charAt(0).toUpperCase();

  if (logoUrl && !imgFailed) {
    return (
      <img
        src={logoUrl}
        alt={`${name} channel logo`}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${sizeClass} rounded-full object-cover shrink-0 border border-white/10 bg-[#212121]`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full shrink-0 flex items-center justify-center font-display font-medium text-white select-none`}
      style={{ backgroundColor: avatarBgColor || '#0B57D0' }}
      aria-label={`${name} channel avatar`}
    >
      <span className={textSizeClass}>{initial}</span>
    </div>
  );
};

export const VideoThumbnail: React.FC<{
  title: string;
  thumbnailUrl: string;
  thumbnailPalette: string;
  format: VideoFormat;
  className?: string;
}> = ({ title, thumbnailUrl, thumbnailPalette, format, className = 'w-[76px] h-[56px]' }) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [thumbnailUrl]);

  const isShort = format === 'short';

  return (
    <div
      className={`${className} rounded-lg bg-[#0B0B0B] border border-white/10 overflow-hidden shrink-0 flex items-center justify-center relative`}
    >
      {thumbnailUrl && !imgFailed ? (
        isShort ? (
          <>
            <img
              src={thumbnailUrl}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover scale-125 blur-md brightness-75 saturate-150"
            />
            <img
              src={thumbnailUrl}
              alt={title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="relative z-10 h-full w-[48%] object-cover"
            />
          </>
        ) : (
          <img
            src={thumbnailUrl}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        )
      ) : (
        <div
          className={`${
            isShort ? 'h-full w-[58%] rounded-[3px]' : 'w-full h-full'
          } bg-gradient-to-br ${thumbnailPalette || 'from-emerald-700 via-teal-900 to-zinc-950'} flex flex-col items-center justify-center p-1 text-center relative`}
        >
          <div className="w-4 h-4 rounded-full bg-white/15 flex items-center justify-center">
            <Play size={8} className="text-white fill-white ml-0.5" />
          </div>
        </div>
      )}
    </div>
  );
};
