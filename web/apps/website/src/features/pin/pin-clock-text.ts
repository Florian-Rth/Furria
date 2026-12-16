const pad = (value: number): string => String(value).padStart(2, '0');

export const clockTextOf = (seconds: number): string => {
  const whole = Math.max(0, Math.round(seconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  return `${hours}:${pad(minutes)}:${pad(whole % 60)}`;
};
