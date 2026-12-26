import SozlukEkrani from '@/components/dictionary/SozlukEkrani';
import { getHomepageInitialData } from '@/lib/homepage/homepageData';

export default function SozlukPage() {
  const initialData = getHomepageInitialData();
  return (
    <main className="flex-1">
      <SozlukEkrani initialData={initialData} />
    </main>
  );
}
