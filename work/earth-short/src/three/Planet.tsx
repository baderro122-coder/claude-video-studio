import { Earth, EarthProps } from "./Earth";
import { Clouds } from "./Clouds";
import { Atmosphere } from "./Atmosphere";

// الأرض + الغيوم (أبطأ دوراناً) + هالة الغلاف الجوي. الدوران مرتبط بالإطار العام => متصل عبر المشاهد
export const spinAt = (g: number) => 0.6 + g * 0.0035;
export const cloudSpinAt = (g: number) => 1.3 + g * 0.0022;

export const Planet: React.FC<Omit<EarthProps, "spin"> & { g: number; clouds?: number; atmo?: number }> = ({ g, clouds = 1, atmo = 1, fade = 1, ...rest }) => (
  <>
    <Earth spin={spinAt(g)} fade={fade} {...rest} />
    {clouds > 0 && <Clouds spin={cloudSpinAt(g)} sunDir={rest.sunDir} opacity={clouds * fade} />}
    {atmo > 0 && <Atmosphere sunDir={rest.sunDir} intensity={atmo * fade} />}
  </>
);
