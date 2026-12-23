const githubUrl = 'https://github.com/ztumanog/cerkesce';
const contactEmail = 'info@aggbze.org';

const linkClass =
  'break-words text-emerald-800 underline underline-offset-4 hover:text-emerald-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 dark:text-emerald-300 dark:hover:text-emerald-200';

export default function HakkimizdaPage() {
  return (
    <section
      aria-labelledby="about-title"
      className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 md:py-14"
    >
      <h1
        id="about-title"
        className="mb-8 text-center text-3xl font-bold text-slate-900 sm:mb-12 sm:text-4xl dark:text-white"
      >
        Hakkımızda <span aria-hidden="true">/</span>{' '}
        <span lang="en">About Us</span>
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2">
        <article
          lang="tr"
          aria-labelledby="about-tr"
          className="min-w-0 pb-8 md:pb-0 md:pr-8 lg:pr-12"
        >
          <h2
            id="about-tr"
            className="mb-5 text-xl font-semibold text-emerald-800 dark:text-emerald-300"
          >
            Türkçe
          </h2>

          <div className="space-y-5 leading-relaxed text-slate-700 dark:text-slate-200">
            <p>
              <span translate="no">Adıge Gupsıse Gup (AGG)</span>, dünyanın
              farklı coğrafyalarında yaşayan Çerkesleri bir araya getiren
              bağımsız bir düşünce platformudur. Çerkes toplumunun dili,
              kültürü ve geleceği üzerine araştırmalar yapılmasını, mevcut
              bilgi birikiminin belgelenmesini ve bu çalışmaların kamuoyuyla
              paylaşılmasını desteklemektedir. Çerkesçenin öğrenilmesi,
              gündelik yaşamda kullanılması ve yeni kuşaklara aktarılması,
              AGG’nin başlıca çalışma alanlarından biridir.
            </p>

            <p>
              <span translate="no">AGG BZE</span>, Adıge Gupsıse Gup’un
              Çerkesçe dil çalışmalarını bir araya getirdiği dijital
              platformdur. Zeki Tuman koordinatörlüğünde yürütülen çalışmalar,{' '}
              <em>Türkiye Diasporasında Çerkesçeyi Canlandırma Modeli</em>{' '}
              raporunda önerilen yaklaşımı uygulamaya geçirmeyi
              amaçlamaktadır. Bu kapsamda Çerkesçe öğretim materyallerinin
              hazırlanması, Türkiye’de kullanılan Çerkesçe söz varlığının
              belgelenmesi ve sözlük, ses kaydı ve metin gibi kaynakların
              dijital ortamda erişilebilir hâle getirilmesi hedeflenmektedir.
            </p>

            <p>
              <span translate="no">AGG BZE</span>, bu çalışmaları Çerkesçeyi
              canlandırma faaliyeti kapsamında yürütmektedir. Çerkesçenin
              farklı coğrafyalarda ve konuşur topluluklarında gelişen
              birikiminden yararlanmaktadır. Öğretim materyallerini, sözlükleri
              ve dijital içerikleri Çerkesçe ortak adı altında, birbirini
              tamamlayacak biçimde geliştirmektedir.
            </p>

            <p>
              Bu kapsamda hazırlanan Çerkesçe Sözlük, farklı sözlüklerde yer
              alan kelimeleri ve karşılıklarını tek bir arama ekranında
              toplamaktadır. Kullanıcılar Batı Çerkesçesi (Adıgece) ve Doğu
              Çerkesçesi (Kabardeyce) kaynaklarında arama yapabilmektedir.
              Sözlük, Çerkesçenin yanı sıra Türkçe, İngilizce, Rusça ve Arapça
              kaynaklarda yer alan karşılıkları da incelemeye imkân
              vermektedir. Çerkesçe Kiril klavyesi, bilgisayarında veya
              telefonunda bu harfler bulunmayan kullanıcıların arama kutusuna
              doğrudan Çerkesçe yazmasını sağlamaktadır. Sonuçlarda kaynak
              bilgisi gösterilmektedir. Böylece aynı kelimenin farklı
              sözlüklerde nasıl açıklandığını ve hangi karşılıklarla
              verildiğini karşılaştırmak mümkün olmaktadır.
            </p>

            <p>
              Sözlük, Çerkesçe öğrenenlerin bir kelimenin anlamına ulaşmasını,
              konuşurların farklı kullanımları karşılaştırmasını ve
              araştırmacıların ilgili sözlük kaynağını bulmasını kolaylaştırmak
              için geliştirilmiştir.
            </p>

            <p>
              Sözlüğün kaynak kodu GitHub’da herkese açık olarak
              yayımlanmaktadır. Geliştiriciler uygulamanın nasıl çalıştığını
              inceleyebilir, teknik sorunları bildirebilir ve iyileştirme
              önerileri paylaşabilir.
            </p>

            <p>
              <strong>GitHub:</strong>{' '}
              <a href={githubUrl} className={linkClass}>
                {githubUrl}
              </a>
            </p>

            <p>
              Sözlükte bir yazım veya anlam hatası fark ederseniz, eksik bir
              maddeye ilişkin kaynak önermek isterseniz ya da çalışmaya katkı
              sunmak isterseniz bizimle iletişime geçebilirsiniz. Önerinize
              madde başlığını ve varsa başvurduğunuz kaynağı eklemeniz, kaydı
              incelememizi kolaylaştırır.
            </p>

            <p>
              <strong>İletişim:</strong>{' '}
              <a href={'mailto:' + contactEmail} className={linkClass}>
                {contactEmail}
              </a>
            </p>
          </div>
        </article>

        <article
          lang="en"
          aria-labelledby="about-en"
          className="min-w-0 border-t border-slate-300 pt-8 md:border-t-0 md:border-l md:pt-0 md:pl-8 lg:pl-12 dark:border-slate-700"
        >
          <h2
            id="about-en"
            className="mb-5 text-xl font-semibold text-emerald-800 dark:text-emerald-300"
          >
            English
          </h2>

          <div className="space-y-5 leading-relaxed text-slate-700 dark:text-slate-200">
            <p>
              <span translate="no">Adıge Gupsıse Gup (AGG)</span> is an
              independent intellectual platform that brings together
              Circassians living in different parts of the world. It supports
              research on the language, culture, and future of Circassian
              society, the documentation of existing knowledge, and the
              dissemination of these studies to the wider public. Promoting
              the learning and everyday use of the Circassian language, as
              well as its transmission to future generations, is one of
              AGG’s primary areas of activity.
            </p>

            <p>
              <span translate="no">AGG BZE</span> is the digital platform
              through which Adıge Gupsıse Gup brings together its Circassian
              language initiatives. Coordinated by Zeki Tuman, these
              initiatives aim to implement the approach proposed in the
              report{' '}
              <em>
                A Model for the Revitalization of the Circassian Language in
                the Diaspora in Türkiye (
                <span lang="tr">
                  Türkiye Diasporasında Çerkesçeyi Canlandırma Modeli
                </span>
                )
              </em>
              . Within this framework, AGG BZE aims to develop Circassian
              language learning materials, document the Circassian vocabulary
              used in Türkiye, and make resources such as dictionaries, audio
              recordings, and texts digitally accessible.
            </p>

            <p>
              <span translate="no">AGG BZE</span> carries out these
              initiatives as part of its Circassian language revitalization
              efforts. It draws upon the linguistic heritage developed across
              different geographical regions and speaker communities.
              Educational materials, dictionaries, and digital content are
              developed under the shared designation of Circassian in a
              complementary manner.
            </p>

            <p>
              Developed within this framework, the Circassian Dictionary
              brings together words and their equivalents from various
              dictionaries within a single search interface. Users can search
              resources in both West Circassian (Adyghe) and East Circassian
              (Kabardian). In addition to Circassian, the dictionary allows
              users to explore equivalents found in Turkish, English,
              Russian, and Arabic sources. The integrated Circassian Cyrillic
              keyboard enables users who do not have these characters
              available on their computers or mobile devices to type directly
              in Circassian into the search field. Source information is
              displayed alongside the search results, making it possible to
              compare how the same word is defined and which equivalents are
              provided in different dictionaries.
            </p>

            <p>
              The dictionary has been developed to help Circassian language
              learners find the meanings of words, speakers compare
              different usages, and researchers identify relevant dictionary
              sources.
            </p>

            <p>
              The dictionary’s source code is publicly available on GitHub.
              Developers can examine how the application works, report
              technical issues, and share suggestions for improvement.
            </p>

            <p>
              <strong>GitHub:</strong>{' '}
              <a href={githubUrl} className={linkClass}>
                {githubUrl}
              </a>
            </p>

            <p>
              If you notice a spelling or meaning-related error in the
              dictionary, wish to suggest a source for a missing entry, or
              would like to contribute to the project, please contact us.
              Including the relevant headword and, where applicable, the
              source you consulted will help us review the entry more
              efficiently.
            </p>

            <p>
              <strong>Contact:</strong>{' '}
              <a href={'mailto:' + contactEmail} className={linkClass}>
                {contactEmail}
              </a>
            </p>
          </div>
        </article>
      </div>
    </section>
  );
}
