import { Page, meta, resolve } from './page-parts.tsx';

export const generateMetadata = () => meta(resolve());
export default function Home() { return <Page w={resolve()} />; }
