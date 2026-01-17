import { ExternalLink } from "lucide-react";

const PUBLISH_DOMAIN = "zylis.app";

const IFRAME_WIDTH = 1024;
const IFRAME_HEIGHT = 640;
const IFRAME_SCALE = 0.25;

const SCALED_WIDTH = IFRAME_WIDTH * IFRAME_SCALE;
const SCALED_HEIGHT = IFRAME_HEIGHT * IFRAME_SCALE;

type CreationPreviewCardProps = {
  name: string;
  slug: string;
};

export default function CreationPreviewCard({ name, slug }: CreationPreviewCardProps) {
  const url = `https://${slug}.${PUBLISH_DOMAIN}`;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-md hover:border-gray-300 transition-all"
    >
      <div
        className="relative overflow-hidden bg-gray-100 mx-auto"
        style={{ width: SCALED_WIDTH, height: SCALED_HEIGHT }}
      >
        {/* TODO: Replace live iframe with a static preview image. */}
        <iframe
          src={url}
          title={name}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          className="absolute top-0 left-0 origin-top-left pointer-events-none"
          style={{
            width: `${IFRAME_WIDTH}px`,
            height: `${IFRAME_HEIGHT}px`,
            transform: `scale(${IFRAME_SCALE})`,
          }}
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white rounded-full p-2 shadow-lg">
            <ExternalLink className="w-5 h-5 text-gray-700" />
          </div>
        </div>
      </div>
      <div className="px-3 py-2.5 border-t border-gray-100">
        <p className="text-sm font-medium text-gray-900 truncate">{name}</p>
        <p className="text-xs text-gray-500 truncate">{slug}.{PUBLISH_DOMAIN}</p>
      </div>
    </a>
  );
}
