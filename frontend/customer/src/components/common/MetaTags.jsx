import { Helmet } from 'react-helmet-async';

const DEFAULT_TITLE = 'MM Interior | Premium Interior Design';
const DEFAULT_DESCRIPTION =
  'MM Interior crafts bespoke living and commercial spaces that blend elegance with functionality.';
const DEFAULT_IMAGE = '/og-image.jpg';

export default function MetaTags({
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  image = DEFAULT_IMAGE,
}) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
    </Helmet>
  );
}
