import LogoMark from "./logoMark";

export default function Logo() {
  return (<>
    <div className="flex gap-1.5 items-center">
      <LogoMark />
      <span className="font-serif text-[22px] leading-none font-bold">
        SourceSense
      </span>
    </div>
  </>
  );
}