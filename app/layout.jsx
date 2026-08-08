export const metadata = {
  title: "Amaïssa Cos — Soins bio du Sénégal",
  description: "Produits bio conçus pour révéler l'éclat naturel de toutes les peaux.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
