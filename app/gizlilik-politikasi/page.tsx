import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Gizlilik Politikası / Privacy Policy - Çerkesçe Sözlük',
};

const sectionHeading = 'mt-8 mb-3 text-2xl leading-snug font-bold text-[#555]';
const linkClass =
  'break-words text-[#17549a] underline underline-offset-2 focus-visible:outline-2 focus-visible:outline-offset-3';

export default function GizlilikPolitikasiPage() {
  return (
    <section aria-labelledby="privacy-title" className="bg-white text-[#333]">
      <div className="mx-auto max-w-[1160px] px-5 py-12 leading-[1.6] md:px-8">
        <h1
          id="privacy-title"
          className="mb-8 text-center text-[2rem] leading-tight font-bold text-[#d97706]"
        >
          Gizlilik Politikası <span aria-hidden="true">/</span>{' '}
          <span lang="en">Privacy Policy</span>
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2">
          <article className="min-w-0 md:pr-8" lang="tr" aria-labelledby="language-tr">
            <p className="mb-3 text-sm font-bold text-[#555]" id="language-tr">Türkçe</p>

            <p className="mb-4">Bu politika, <strong translate="no">Adıge Gupsıse Gup (AGG)</strong> bünyesindeki AGG BZE Çerkesçe Sözlük’ün <a className={linkClass} href="https://sozluk.aggbze.org/">sozluk.aggbze.org</a> adresindeki web sürümünü kapsamaktadır. Sözlüğü kullanırken hangi bilgilerin sunucuya gönderildiğini, hangilerinin tarayıcınızda saklandığını ve bizimle nasıl iletişime geçebileceğinizi açıklamaktadır.</p>

            <h2 className={sectionHeading}>Sözlük aramaları</h2>
            <p className="mb-4">Arama kutusuna yazdığınız ifade ve seçtiğiniz arama modu, sonuçların hazırlanması için sözlük sunucusuna gönderilmektedir. Sözlük aramaları için internet bağlantısı gerekmektedir. Daha önce yüklenen bazı sayfalar ve dosyalar, tarayıcınızın önbelleğinde bulunuyorsa çevrimdışı görüntülenebilmektedir.</p>

            <h2 className={sectionHeading}>Tarayıcınızda saklanan bilgiler</h2>
            <p className="mb-4">Arama geçmişi, kaydettiğiniz kelimeler ve yazı boyutu, satır aralığı, harf aralığı ve kontrast gibi görüntüleme tercihleri tarayıcınızın yerel depolama alanında tutulmaktadır. Arama geçmişinizi sözlük içinden temizleyebilirsiniz. Tarayıcı ayarlarından bu siteye ait verileri silerseniz yerel geçmişiniz, kaydettiğiniz kelimeler ve tercihleriniz de silinmektedir.</p>

            <h2 className={sectionHeading}>Kelime önerileri</h2>
            <p className="mb-4"><strong>Kelime Öner</strong> formunu kullandığınızda önerdiğiniz kelime, anlamı, forma yazdığınız ad ve varsa eklediğiniz kavram bilgisi inceleme için sunucuya gönderilmektedir. Gönderilen kelimeler, anlamları ve önerilerin inceleme durumu sözlükteki <strong>Gönderilen Öneriler</strong> bölümünde diğer ziyaretçiler tarafından görülebilmektedir. Önerilerinize telefon numarası, e-posta adresi veya başka kişilere ait kişisel bilgiler eklemeyin.</p>

            <h2 className={sectionHeading}>Barındırma ve teknik kayıtlar</h2>
            <p className="mb-4">Web sitesi Vercel altyapısında barındırılmaktadır. Siteye bağlandığınızda veya arama yaptığınızda, IP adresi, tarayıcı bilgisi ve istek zamanı gibi teknik bilgiler hizmetin sunulması, güvenliğin sağlanması ve hataların incelenmesi için barındırma altyapısı tarafından işlenebilmektedir.</p>

            <h2 className={sectionHeading}>İletişim ve kişisel verileriniz</h2>
            <p className="mb-4">Bize e-posta gönderdiğinizde e-posta adresinizi ve mesajınızda paylaştığınız bilgileri talebinizi incelemek, yanıtlamak ve gerektiğinde takip etmek için kullanırız. Gizlilikle ilgili sorularınızı veya kişisel verilerinize ilişkin bilgi alma, düzeltme ve silme taleplerinizi bize iletebilirsiniz.</p>

            <p className="mb-4"><strong>İletişim:</strong> <a className={linkClass} href="mailto:info@aggbze.org">info@aggbze.org</a></p>
          </article>

          <article
            className="mt-6 min-w-0 border-t border-[#d8d8d8] pt-6 md:mt-0 md:border-t-0 md:border-l md:pt-0 md:pl-8"
            lang="en"
            aria-labelledby="language-en"
          >
            <p className="mb-3 text-sm font-bold text-[#555]" id="language-en">English</p>

            <p className="mb-4">This policy applies to the web version of the AGG BZE Circassian Dictionary, a project of <strong translate="no">Adıge Gupsıse Gup (AGG)</strong>, available at <a className={linkClass} href="https://sozluk.aggbze.org/">sozluk.aggbze.org</a>. It explains what information is sent to the server when you use the dictionary, what is stored in your browser, and how to contact us.</p>

            <h2 className={sectionHeading}>Dictionary searches</h2>
            <p className="mb-4">The term you enter in the search box and the search mode you select are sent to the dictionary server to generate results. An internet connection is required to search the dictionary. Some previously loaded pages and files may be available offline if they are still in your browser’s cache.</p>

            <h2 className={sectionHeading}>Information stored in your browser</h2>
            <p className="mb-4">Your search history, saved words, and display preferences, such as font size, line spacing, letter spacing, and contrast, are stored in your browser’s local storage. You can clear your search history from within the dictionary. Clearing this site’s data in your browser settings also removes your local search history, saved words, and preferences.</p>

            <h2 className={sectionHeading}>Word suggestions</h2>
            <p className="mb-4">When you use the <strong>Suggest a Word</strong> form, the word you suggest, its meaning, the name you enter, and any concept information you provide are sent to the server for review. Other visitors can see submitted words, their meanings, and the status of each suggestion in the dictionary’s <strong>Submitted Suggestions</strong> section. Please leave phone numbers, email addresses, and other people’s personal information out of your suggestions.</p>

            <h2 className={sectionHeading}>Hosting and technical logs</h2>
            <p className="mb-4">The website is hosted on Vercel. When you access the site or run a search, the hosting infrastructure may process technical information, such as your IP address, browser information, and the time of the request, to deliver the service, maintain security, and investigate errors.</p>

            <h2 className={sectionHeading}>Contact and your personal data</h2>
            <p className="mb-4">When you email us, we use your email address and the information you share in your message to review, respond to, and follow up on your request as needed. You can contact us with privacy questions or to request information about, correction of, or deletion of your personal data.</p>

            <p className="mb-4"><strong>Contact:</strong> <a className={linkClass} href="mailto:info@aggbze.org">info@aggbze.org</a></p>
          </article>
        </div>
      </div>
    </section>
  );
}
