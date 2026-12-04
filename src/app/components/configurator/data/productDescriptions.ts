import type { LocalizedText } from "../types";
import type { ConfigurableProductId } from "./equipmentConfiguration";

export const productDescriptions: Record<ConfigurableProductId, LocalizedText> = {
  fryer: [
    "Nur an der Rückwand. Mindestens 38 cm Abstand zu Spüle und Hygienebereich. Der Dunstabzug folgt der Fritteuse und kann abgewählt werden.",
    "Rear wall only. Keep at least 38 cm from the sink and hygiene area. The extractor hood follows the fryer and can be turned off.",
    "Len pri zadnej stene. Od drezu a hygienickej zóny musí byť vzdialená aspoň 38 cm. Odsávač pár sa presúva s fritézou a možno ho vypnúť.",
  ],
  "double-fryer": [
    "Nur an der Rückwand. Mindestens 38 cm Abstand zu Spüle und Hygienebereich. Der erforderliche Dunstabzug wird automatisch mitbewegt.",
    "Rear wall only. Keep at least 38 cm from the sink and hygiene area. The required extractor hood moves with the fryer automatically.",
    "Len pri zadnej stene. Od drezu a hygienickej zóny musí byť vzdialená aspoň 38 cm. Povinný odsávač pár sa presúva automaticky.",
  ],
  "extractor-hood": [
    "An der Rückwand montiert. Hält 28 cm Abstand zu den Seitenwänden und darf keinen Hängeschrank überlappen.",
    "Mounted on the rear wall. Keeps 28 cm clear of the side walls and cannot overlap a wall cabinet.",
    "Montuje sa na zadnú stenu. Od bočných stien musí byť vzdialený 28 cm a nesmie sa prekrývať so závesnou skrinkou.",
  ],
  "gas-griddle": [
    "Vorne oder hinten platzierbar. Vorne gehört der Spritzschutz fest dazu; hinten kann ein Dunstabzug verwendet werden. Die Einheit wird gemeinsam verschoben.",
    "Can be placed at the front or rear. The splash guard is required at the front; an extractor hood is available at the rear. The unit moves together.",
    "Možno ho umiestniť vpredu alebo vzadu. Vpredu je povinné ochranné sklo; vzadu možno použiť odsávač pár. Celá zostava sa presúva spolu.",
  ],
  "contact-grill": [
    "Vorne oder hinten auf der Arbeitsfläche platzierbar. Vorne kann ein Spritzschutz ergänzt werden; auch der feste Gasschrank ist als Stellfläche möglich.",
    "Can be placed on the worktop at the front or rear. A splash guard is optional at the front; the fixed gas cabinet can also support it.",
    "Možno ho položiť na pracovnú plochu vpredu alebo vzadu. Vpredu možno pridať ochranné sklo; môže stáť aj na pevnej plynovej skrini.",
  ],
  "electric-griddle": [
    "Nur an der Verkaufsseite platzierbar. Der erforderliche Spritzschutz wird automatisch hinzugefügt und mitverschoben.",
    "Sales side only. The required splash guard is added automatically and moves with the griddle.",
    "Len na predajnej strane. Povinné ochranné sklo sa pridá automaticky a presúva sa spolu s platňou.",
  ],
  induction: [
    "Vorne oder hinten auf der Arbeitsfläche platzierbar, auch auf dem festen Gasschrank. Vorne ist ein Spritzschutz, hinten ein Dunstabzug optional.",
    "Can be placed on the front or rear worktop, including the fixed gas cabinet. A splash guard is optional at the front and an extractor hood at the rear.",
    "Možno ho položiť na pracovnú plochu vpredu alebo vzadu, aj na pevnú plynovú skriňu. Vpredu je voliteľné ochranné sklo, vzadu odsávač pár.",
  ],
  "bottle-fridge": [
    "Feste Position hinten rechts. Der Kühlschrank kann nicht frei verschoben oder auf einem Radkasten platziert werden.",
    "Fixed position at the rear right. The fridge cannot be moved freely or placed over a wheel arch.",
    "Pevná poloha vzadu vpravo. Chladničku nemožno voľne presúvať ani umiestniť nad podbeh kolesa.",
  ],
  "cooling-top": [
    "Vorne längs oder quer am Anhängerende platzierbar. Andere Geräte dürfen seinen Stellplatz nicht überlappen.",
    "Can be placed lengthwise at the front or across the trailer end. Other equipment cannot overlap its footprint.",
    "Možno ho umiestniť pozdĺžne vpredu alebo priečne na konci prívesu. Iné zariadenia nesmú zasahovať do jeho miesta.",
  ],
  "undercounter-fridge": [
    "Wählbar an einer von drei festen Eckpositionen: vorne links, vorne rechts oder hinten rechts. Radkästen bleiben frei.",
    "Choose one of three fixed corners: front left, front right or rear right. Wheel arches remain clear.",
    "Vyberte jednu z troch pevných rohových polôh: vpredu vľavo, vpredu vpravo alebo vzadu vpravo. Podbehy kolies zostávajú voľné.",
  ],
  "double-sink": [
    "Nur an der Rückwand platzierbar. Der Platz muss frei sein; Fritteusen benötigen mindestens 38 cm Abstand.",
    "Rear wall only. The space must be clear; fryers need at least 38 cm of clearance.",
    "Len pri zadnej stene. Miesto musí byť voľné; fritézy potrebujú odstup aspoň 38 cm.",
  ],
  "hygiene-area": [
    "Nur an der Rückwand. Spüle und Wasserhahn bewegen sich gemeinsam; Fritteusen benötigen mindestens 38 cm Abstand.",
    "Rear wall only. Sink and tap move together; fryers need at least 38 cm of clearance.",
    "Len pri zadnej stene. Drez a batéria sa presúvajú spolu; fritézy potrebujú odstup aspoň 38 cm.",
  ],
  worktable: [
    "Vorne oder hinten platzierbar, sofern die Fläche frei ist. Der Tisch belegt den Platz auf Boden und Arbeitsfläche.",
    "Can be placed at the front or rear if the space is clear. The table occupies floor and worktop space.",
    "Možno ho umiestniť vpredu alebo vzadu, ak je miesto voľné. Stôl zaberá miesto na podlahe aj pracovnej ploche.",
  ],
  "wall-cabinet": [
    "Nur an der Rückwand. Kann über anderen Geräten hängen, aber nie mit einem Dunstabzug überlappen.",
    "Rear wall only. It can hang above other equipment, but must never overlap an extractor hood.",
    "Len na zadnej stene. Môže visieť nad iným zariadením, ale nikdy sa nesmie prekrývať s odsávačom pár.",
  ],
  "splash-guard": [
    "An der Verkaufsseite. Wird bei dafür vorgesehenen Geräten automatisch ergänzt und folgt deren Position.",
    "On the sales side. Added automatically to compatible appliances and follows their position.",
    "Na predajnej strane. Pri príslušných zariadeniach sa pridáva automaticky a sleduje ich polohu.",
  ],
  "kebab-spit": [
    "Nur an der Rückwand auf freier Arbeitsfläche. Ein Dunstabzug kann verwendet werden; der feste Gasschrank ist kein Stellplatz.",
    "Rear wall only on a clear worktop. An extractor hood is optional; the fixed gas cabinet cannot support it.",
    "Len pri zadnej stene na voľnej pracovnej ploche. Odsávač pár je voliteľný; pevná plynová skriňa nie je vhodným miestom.",
  ],
};
