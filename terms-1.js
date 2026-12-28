// Формат рядка: english | IPA | українською | означення | приклад із [формою слова] | переклад прикладу
window.UNITS = [];
window.SECTIONS = [
  { id: 'a', name: 'База', topic: 'Основи блокчейну' },
  { id: 'b', name: 'Ринок', topic: 'Ринок і сервіси' },
  { id: 'c', name: 'Аналітика', topic: 'Відстеження та AML' },
  { id: 'd', name: 'Загрози', topic: 'Кіберзлочини' },
  { id: 'e', name: 'Слідство', topic: 'Робота слідства' }
];
const unit = (sec, id, model, name, about, rows) => UNITS.push({ sec, id, model, name, about, rows: rows.trim().split('\n') });

unit('a', 'chain', 'blocks', 'Блокчейн', 'Блоки, вузли та хеші', `
blockchain|ˈblɒktʃeɪn|блокчейн|Розподілений реєстр, у якому записи зібрані в блоки, послідовно зв'язані хешами.|Every transfer is visible on the [blockchain].|Кожен переказ видно в блокчейні.
block|blɒk|блок|Пакет підтверджених транзакцій, доданий до ланцюга як одне ціле.|This [block] contains two thousand transactions.|Цей блок містить дві тисячі транзакцій.
node|nəʊd|вузол|Комп'ютер, що зберігає копію блокчейну й перевіряє правила мережі.|A [node] checks every new transaction.|Вузол перевіряє кожну нову транзакцію.
ledger|ˈledʒə|реєстр|Упорядкований облік усіх операцій; у блокчейні він спільний і публічний.|The public [ledger] shows all transfers.|Публічний реєстр показує всі перекази.
hash|hæʃ|хеш|Рядок фіксованої довжини, обчислений із даних; найменша зміна даних повністю змінює його.|Please send us the transaction [hash].|Будь ласка, надішліть нам хеш транзакції.
miner|ˈmaɪnə|майнер|Учасник мережі Proof of Work, який обчисленнями створює нові блоки за винагороду.|The [miner] received a block reward.|Майнер отримав винагороду за блок.
validator|ˈvælɪdeɪtə|валідатор|Учасник мережі Proof of Stake, який підтверджує блоки, заклавши власні монети.|Each [validator] locks coins as a deposit.|Кожен валідатор блокує монети як заставу.
consensus|kənˈsensəs|консенсус|Правила, за якими вузли погоджуються щодо єдиного стану реєстру.|The network reached [consensus] in seconds.|Мережа досягла консенсусу за секунди.
timestamp|ˈtaɪmstæmp|мітка часу|Зафіксований час створення блока або події.|Compare the [timestamp] with the bank record.|Порівняйте мітку часу з банківським записом.
block height|blɒk haɪt|висота блока|Порядковий номер блока від початку ланцюга.|The [block height] helps us find the exact moment.|Висота блока допомагає нам знайти точний момент.
fork|fɔːk|форк, розгалуження|Поділ ланцюга або протоколу на дві версії з різними правилами.|After the [fork] there were two separate coins.|Після форку стало дві окремі монети.
smart contract|smɑːt ˈkɒntrækt|смартконтракт|Програма в блокчейні, що автоматично виконує закладені умови.|The [smart contract] sends tokens automatically.|Смартконтракт надсилає токени автоматично.
block explorer|blɒk ɪkˈsplɔːrə|оглядач блоків|Вебсервіс для перегляду адрес, транзакцій і блоків.|Open the address in a [block explorer].|Відкрийте адресу в оглядачі блоків.
immutable|ɪˈmjuːtəbl|незмінний|Такий, який після запису неможливо непомітно відредагувати чи видалити.|Records on the chain are [immutable].|Записи в ланцюзі незмінні.
`);

unit('a', 'tx', 'transfer', 'Транзакції', 'Перекази, комісії, підтвердження', `
transaction|trænˈzækʃn|транзакція|Підписана власником операція, що змінює стан блокчейну, зазвичай переказ активу.|The [transaction] was confirmed yesterday.|Транзакцію підтвердили вчора.
transfer|ˈtrænsfɜː|переказ|Переміщення активу з однієї адреси на іншу.|We found a large [transfer] to an exchange.|Ми знайшли великий переказ на біржу.
sender|ˈsendə|відправник|Адреса або особа, від якої надходять кошти.|The [sender] used a new wallet.|Відправник використав новий гаманець.
recipient|rɪˈsɪpiənt|отримувач|Адреса або особа, якій надходять кошти.|The [recipient] moved the funds in five minutes.|Отримувач перемістив кошти за п'ять хвилин.
amount|əˈmaʊnt|сума|Кількість активу, переданого в операції.|Check the [amount] and the date.|Перевірте суму та дату.
fee|fiː|комісія|Плата мережі або сервісу за обробку операції.|The sender paid a small [fee].|Відправник сплатив невелику комісію.
gas|ɡæs|газ|Одиниця обчислювальних витрат у мережах EVM, за яку сплачують комісію.|Someone sent ETH to pay for [gas].|Хтось надіслав ETH для оплати газу.
confirmation|ˌkɒnfəˈmeɪʃn|підтвердження|Кожен блок, доданий після блока з транзакцією; що їх більше, то важче її скасувати.|Wait for six [confirmations].|Зачекайте на шість підтверджень.
input|ˈɪnpʊt|вхід|Кошти, які витрачає транзакція; у Bitcoin це невитрачені виходи попередніх операцій.|This transaction has three [inputs].|Ця транзакція має три входи.
output|ˈaʊtpʊt|вихід|Частина коштів, яку транзакція спрямовує на певну адресу.|The second [output] is the change.|Другий вихід є рештою.
change address|tʃeɪndʒ əˈdres|адреса решти|Адреса, на яку відправнику повертається різниця після переказу в мережі UTXO.|The [change address] belongs to the sender.|Адреса решти належить відправнику.
pending|ˈpendɪŋ|в очікуванні|Статус операції, яку надіслано, але ще не включено до блока.|The withdrawal is still [pending].|Виведення досі в очікуванні.
mempool|ˈmempuːl|мемпул|Черга непідтверджених транзакцій, які чекають на включення до блока.|The transaction stayed in the [mempool] for an hour.|Транзакція залишалася в мемпулі годину.
balance|ˈbæləns|баланс, залишок|Кількість активів на адресі або рахунку в певний момент.|The current [balance] is zero.|Поточний баланс нульовий.
`);

unit('a', 'wallet', 'wallet', 'Гаманці та ключі', 'Доступ до активів', `
wallet|ˈwɒlɪt|гаманець|Програма або пристрій, що зберігає ключі та підписує транзакції.|The suspect has more than one [wallet].|Підозрюваний має більш ніж один гаманець.
address|əˈdres|адреса|Публічний ідентифікатор у мережі, на який надсилають активи.|Copy the full [address], not only the first characters.|Скопіюйте повну адресу, а не лише перші символи.
private key|ˈpraɪvət kiː|приватний ключ|Секретне число, що дає повний контроль над активами адреси.|Never share your [private key].|Ніколи не передавайте свій приватний ключ.
public key|ˈpʌblɪk kiː|публічний ключ|Відкритий ключ, пов'язаний із приватним; ним перевіряють підпис.|The address comes from the [public key].|Адреса походить від публічного ключа.
seed phrase|siːd freɪz|сид-фраза|Набір із 12–24 слів, за яким відновлюють усі ключі гаманця.|The victim typed the [seed phrase] on a fake website.|Потерпілий увів сид-фразу на фальшивому вебсайті.
signature|ˈsɪɡnətʃə|підпис|Криптографічний доказ того, що операцію схвалив власник ключа.|The [signature] proves control of the key.|Підпис доводить контроль над ключем.
hot wallet|hɒt ˈwɒlɪt|гарячий гаманець|Гаманець, ключі якого зберігаються на пристрої з доступом до інтернету.|The hackers emptied the exchange's [hot wallet].|Хакери спустошили гарячий гаманець біржі.
cold wallet|kəʊld ˈwɒlɪt|холодний гаманець|Гаманець, ключі якого зберігаються без підключення до інтернету.|Most reserves are in a [cold wallet].|Більшість резервів міститься в холодному гаманці.
hardware wallet|ˈhɑːdweə ˈwɒlɪt|апаратний гаманець|Окремий фізичний пристрій для зберігання ключів і підпису операцій.|Officers found a [hardware wallet] in the desk.|Працівники знайшли апаратний гаманець у столі.
custodial wallet|kʌˈstəʊdiəl ˈwɒlɪt|кастодіальний гаманець|Гаманець, ключами якого володіє сервіс, а не користувач.|With a [custodial wallet], the company holds the keys.|У кастодіальному гаманці ключі зберігає компанія.
unhosted wallet|ʌnˈhəʊstɪd ˈwɒlɪt|некастодіальний гаманець|Гаманець, ключами якого володіє лише сам користувач, без посередника.|The funds went to an [unhosted wallet].|Кошти пішли на некастодіальний гаманець.
multisig|ˈmʌltisɪɡ|мультипідпис|Схема, у якій для операції потрібні підписи кількох ключів.|A [multisig] wallet needs two of three signatures.|Гаманець із мультипідписом потребує двох із трьох підписів.
owner|ˈəʊnə|власник|Особа, яка має права на актив або фактично його контролює.|We need to identify the [owner] of this address.|Нам потрібно встановити власника цієї адреси.
backup|ˈbækʌp|резервна копія|Збережена копія даних або ключів на випадок втрати.|He kept a paper [backup] at home.|Він тримав паперову резервну копію вдома.
`);

unit('a', 'coins', 'coins', 'Монети й токени', 'Види криптоактивів', `
cryptocurrency|ˈkrɪptəʊˌkʌrənsi|криптовалюта|Цифровий актив, захищений криптографією, який працює без єдиного емітента чи банку.|The victim bought [cryptocurrency] for the first time.|Потерпілий уперше купив криптовалюту.
virtual asset|ˈvɜːtʃuəl ˈæset|віртуальний актив|Цифрове вираження вартості, яким можна торгувати, яке можна передавати та використовувати для платежів чи інвестицій.|A [virtual asset] can be moved across borders quickly.|Віртуальний актив можна швидко перемістити через кордони.
coin|kɔɪn|монета|Власний актив блокчейну, наприклад BTC або ETH.|Bitcoin was the first [coin].|Біткоїн був першою монетою.
token|ˈtəʊkən|токен|Актив, випущений смартконтрактом поверх наявного блокчейну.|USDT is a [token] on several networks.|USDT є токеном у кількох мережах.
stablecoin|ˈsteɪblkɔɪn|стейблкоїн|Токен, курс якого прив'язаний до іншого активу, найчастіше до долара.|Criminals often prefer a [stablecoin].|Злочинці часто віддають перевагу стейблкоїну.
issuer|ˈɪʃuːə|емітент|Компанія або особа, яка випускає актив і може керувати його обігом.|The [issuer] can freeze these tokens.|Емітент може заморозити ці токени.
supply|səˈplaɪ|пропозиція, емісія|Загальна кількість випущених одиниць активу.|The total [supply] is fixed.|Загальна пропозиція фіксована.
to mint|mɪnt|випускати, карбувати|Створювати нові одиниці токена або NFT.|The attacker [minted] a million fake tokens.|Зловмисник випустив мільйон фальшивих токенів.
to burn|bɜːn|спалювати|Назавжди вилучати токени з обігу.|The issuer [burned] the frozen tokens.|Емітент спалив заморожені токени.
fiat money|ˈfiːæt ˈmʌni|фіатні гроші|Державна валюта, як-от гривня або євро, не забезпечена товаром.|He exchanged crypto for [fiat money].|Він обміняв криптовалюту на фіатні гроші.
privacy coin|ˈprɪvəsi kɔɪn|анонімна монета|Криптовалюта, що технічно приховує відправника, отримувача або суму.|Monero is a well-known [privacy coin].|Monero є відомою анонімною монетою.
value|ˈvæljuː|вартість|Скільки коштує актив у певній валюті на певний час.|Calculate the [value] in dollars on that date.|Обчисліть вартість у доларах на ту дату.
exchange rate|ɪksˈtʃeɪndʒ reɪt|обмінний курс|Ціна одного активу, виражена в іншому.|Which [exchange rate] did you use?|Який обмінний курс ви використали?
peg|peɡ|прив'язка курсу|Механізм утримання ціни стейблкоїна біля цільового рівня.|The stablecoin lost its [peg] to the dollar.|Стейблкоїн втратив прив'язку до долара.
`);

unit('a', 'nets', 'network', 'Мережі', 'UTXO, EVM, TRON, шари', `
network|ˈnetwɜːk|мережа|Сукупність вузлів, що працюють за спільним протоколом.|Which [network] did the victim use?|Яку мережу використав потерпілий?
mainnet|ˈmeɪnnet|основна мережа|Робочий блокчейн, у якому активи мають реальну вартість.|The contract was launched on [mainnet].|Контракт запустили в основній мережі.
testnet|ˈtestnet|тестова мережа|Навчальна копія блокчейну, де монети не мають вартості.|Practise on a [testnet] first.|Спершу потренуйтеся в тестовій мережі.
protocol|ˈprəʊtəkɒl|протокол|Набір правил, за якими взаємодіють учасники мережі або сервісу.|The [protocol] has no central office.|Протокол не має центрального офісу.
account model|əˈkaʊnt ˈmɒdl|модель рахунків|Облік, за якого кожна адреса має один баланс, як в Ethereum і TRON.|TRON uses the [account model].|TRON використовує модель рахунків.
unspent output|ʌnˈspent ˈaʊtpʊt|невитрачений вихід (UTXO)|Одержана частина монет, яку ще не використано як вхід; основа обліку в Bitcoin.|Each [unspent output] can be used only once.|Кожен невитрачений вихід можна використати лише один раз.
layer two|ˈleɪə tuː|другий рівень|Мережа поверх основного блокчейну для дешевших і швидших операцій.|The funds moved to a [layer two] network.|Кошти перейшли в мережу другого рівня.
token standard|ˈtəʊkən ˈstændəd|стандарт токена|Спільні правила для токенів мережі, наприклад ERC-20 або TRC-20.|TRC-20 is a [token standard] on TRON.|TRC-20 є стандартом токена в TRON.
contract address|ˈkɒntrækt əˈdres|адреса контракту|Адреса, за якою розміщено смартконтракт.|Compare the [contract address] with the official one.|Порівняйте адресу контракту з офіційною.
event log|ɪˈvent lɒɡ|журнал подій|Записи, які смартконтракт залишає під час виконання, зокрема про перекази токенів.|The [event log] shows the token transfer.|Журнал подій показує переказ токена.
internal transaction|ɪnˈtɜːnl trænˈzækʃn|внутрішня транзакція|Переміщення коштів, викликане смартконтрактом під час виконання.|The [internal transaction] is easy to miss.|Внутрішню транзакцію легко пропустити.
memo|ˈmeməʊ|мемо, примітка|Додаткове поле переказу; біржі визначають за ним клієнта на спільній адресі.|The [memo] identifies the customer.|Мемо ідентифікує клієнта.
bandwidth|ˈbændwɪdθ|пропускна здатність|Ресурс TRON, який витрачається на обсяг даних транзакції.|The account had no free [bandwidth].|Акаунт не мав вільної пропускної здатності.
decentralized|ˌdiːˈsentrəlaɪzd|децентралізований|Такий, що не керується єдиним центром.|Bitcoin is a [decentralized] network.|Bitcoin є децентралізованою мережею.
`);

unit('b', 'vasp', 'exchange', 'Біржі та VASP', 'Де активи стають грошима', `
exchange|ɪksˈtʃeɪndʒ|біржа|Сервіс для купівлі, продажу й обміну криптоактивів.|The [exchange] answered our request.|Біржа відповіла на наш запит.
service provider|ˈsɜːvɪs prəˈvaɪdə|постачальник послуг|Компанія, що надає послуги; VASP надає їх щодо віртуальних активів.|The [service provider] keeps customer records.|Постачальник послуг зберігає дані клієнтів.
account|əˈkaʊnt|обліковий запис, рахунок|Профіль клієнта в сервісі разом із його залишками та історією.|The [account] was opened in March.|Обліковий запис відкрили в березні.
customer|ˈkʌstəmə|клієнт|Особа, яка користується послугами компанії.|The [customer] passed verification.|Клієнт пройшов верифікацію.
deposit|dɪˈpɒzɪt|депозит, поповнення|Зарахування активів на рахунок у сервісі.|The [deposit] arrived at noon.|Депозит надійшов опівдні.
withdrawal|wɪðˈdrɔːəl|виведення|Переказ активів із рахунку сервісу назовні.|The next [withdrawal] was to a bank card.|Наступне виведення було на банківську картку.
deposit address|dɪˈpɒzɪt əˈdres|депозитна адреса|Адреса, яку біржа закріплює за клієнтом для поповнення.|This [deposit address] belongs to one customer.|Ця депозитна адреса належить одному клієнту.
liquidity|lɪˈkwɪdəti|ліквідність|Здатність швидко купити або продати актив без різкої зміни ціни.|The token has almost no [liquidity].|Токен майже не має ліквідності.
over-the-counter desk|ˌəʊvə ðə ˈkaʊntə desk|позабіржовий майданчик (OTC)|Посередник, що проводить великі угоди напряму, поза біржовою книгою ордерів.|He sold the coins through an [over-the-counter desk].|Він продав монети через позабіржовий майданчик.
peer-to-peer|ˌpɪə tə ˈpɪə|між користувачами (P2P)|Обмін безпосередньо між двома особами, без викупу активу сервісом.|They used [peer-to-peer] trades to hide the source.|Вони використали угоди між користувачами, щоб приховати джерело.
off-ramp|ˈɒf ræmp|виведення у фіат|Точка, де криптоактиви перетворюють на звичайні гроші.|This exchange is the main [off-ramp].|Ця біржа є основною точкою виведення у фіат.
instant exchanger|ˈɪnstənt ɪksˈtʃeɪndʒə|миттєвий обмінник|Сервіс швидкого обміну одного активу на інший, часто без реєстрації.|The coins were sent to an [instant exchanger].|Монети надіслали до миттєвого обмінника.
nested service|ˈnestɪd ˈsɜːvɪs|вкладений сервіс|Сервіс, що працює через рахунки більшої біржі, а не власну інфраструктуру.|The address belongs to a [nested service].|Адреса належить вкладеному сервісу.
licence|ˈlaɪsns|ліцензія|Офіційний дозвіл на провадження певної діяльності.|The company has no [licence] in this country.|Компанія не має ліцензії в цій країні.
`);

unit('b', 'defi', 'pool', 'DeFi', 'Пули, свопи, мости', `
decentralized exchange|ˌdiːˈsentrəlaɪzd ɪksˈtʃeɪndʒ|децентралізована біржа (DEX)|Протокол обміну токенів через смартконтракти без зберігання коштів клієнтів.|The hacker sold tokens on a [decentralized exchange].|Хакер продав токени на децентралізованій біржі.
swap|swɒp|обмін, своп|Обмін одного токена на інший в одній операції.|After the [swap], he had only ETH.|Після обміну в нього був лише ETH.
liquidity pool|lɪˈkwɪdəti puːl|пул ліквідності|Запас двох або більше токенів у смартконтракті, з якого виконують обміни.|The team emptied the [liquidity pool].|Команда спустошила пул ліквідності.
bridge|brɪdʒ|міст|Сервіс, що переносить вартість між різними блокчейнами.|The funds crossed a [bridge] to another network.|Кошти перейшли через міст в іншу мережу.
wrapped token|ræpt ˈtəʊkən|обгорнутий токен|Токен, що представляє актив з іншої мережі у співвідношенні один до одного.|WBTC is a [wrapped token] for bitcoin.|WBTC є обгорнутим токеном біткоїна.
lending|ˈlendɪŋ|кредитування|Надання активів у позику під відсотки.|The [lending] protocol lost its reserves.|Протокол кредитування втратив свої резерви.
collateral|kəˈlætərəl|застава|Актив, що забезпечує повернення позики.|He used ETH as [collateral].|Він використав ETH як заставу.
flash loan|flæʃ ləʊn|миттєва позика|Позика без застави, яку беруть і повертають у межах однієї транзакції.|The attack started with a [flash loan].|Атака почалася з миттєвої позики.
staking|ˈsteɪkɪŋ|стейкінг|Блокування монет для підтримки мережі за винагороду.|The site promised high [staking] rewards.|Сайт обіцяв високі винагороди за стейкінг.
yield|jiːld|дохідність|Прибуток від розміщення активів, зазвичай у відсотках річних.|A guaranteed [yield] is a warning sign.|Гарантована дохідність є тривожною ознакою.
oracle|ˈɒrəkl|оракул|Сервіс, що передає смартконтракту зовнішні дані, наприклад ціни.|The attacker manipulated the price [oracle].|Зловмисник маніпулював ціновим оракулом.
approval|əˈpruːvl|дозвіл на витрачання|Дозвіл смартконтракту розпоряджатися токенами власника.|She signed a dangerous token [approval].|Вона підписала небезпечний дозвіл на витрачання токенів.
to revoke|rɪˈvəʊk|відкликати|Скасовувати раніше наданий дозвіл або право.|[Revoke] the approval immediately.|Негайно відкличте дозвіл.
governance|ˈɡʌvənəns|управління протоколом|Ухвалення рішень щодо протоколу, часто голосуванням власників токенів.|A [governance] vote changed the rules.|Голосування в межах управління протоколом змінило правила.
`);

unit('b', 'trade', 'candles', 'Торгівля', 'Ордери, ринок, маніпуляції', `
market|ˈmɑːkɪt|ринок|Місце або система, де покупці й продавці укладають угоди.|The [market] was very quiet that night.|Ринок тієї ночі був дуже спокійним.
order|ˈɔːdə|ордер, заявка|Доручення купити або продати актив на певних умовах.|The [order] was filled in one second.|Ордер виконали за одну секунду.
trading volume|ˈtreɪdɪŋ ˈvɒljuːm|обсяг торгів|Сума угод з активом за певний період.|The [trading volume] looks fake.|Обсяг торгів має вигляд фальшивого.
profit|ˈprɒfɪt|прибуток|Різниця між доходом і витратами на користь особи.|The app showed a false [profit].|Застосунок показував неправдивий прибуток.
loss|lɒs|збиток, втрата|Зменшення майна або від'ємний результат операції.|The total [loss] is forty thousand dollars.|Загальний збиток становить сорок тисяч доларів.
leverage|ˈliːvərɪdʒ|кредитне плече|Торгівля з використанням позичених коштів.|High [leverage] increases the risk.|Високе кредитне плече збільшує ризик.
pump and dump|pʌmp ənd dʌmp|накачування і скидання|Схема: ціну штучно розганяють, а потім організатори продають актив новачкам.|The chat organised a [pump and dump].|Чат організував накачування і скидання.
wash trading|wɒʃ ˈtreɪdɪŋ|фіктивна торгівля|Угоди між пов'язаними рахунками для імітації попиту.|Two linked wallets did the [wash trading].|Фіктивну торгівлю вели два пов'язані гаманці.
front-running|ˈfrʌnt ˌrʌnɪŋ|випередження угод|Виконання власної операції перед чужою на основі знання про неї.|The bot earned money by [front-running].|Бот заробляв випередженням угод.
insider|ɪnˈsaɪdə|інсайдер|Особа з доступом до непублічної інформації.|An [insider] bought tokens before the news.|Інсайдер купив токени до новини.
broker|ˈbrəʊkə|брокер|Посередник між покупцем і продавцем фінансових активів.|The fake [broker] called every day.|Фальшивий брокер телефонував щодня.
investor|ɪnˈvestə|інвестор|Особа, яка вкладає кошти, очікуючи прибутку.|Each [investor] received a personal link.|Кожен інвестор отримав особисте посилання.
to purchase|ˈpɜːtʃəs|придбати|Купити товар, послугу або актив; офіційніше за buy.|She [purchased] tokens for her savings.|Вона придбала токени за свої заощадження.
to sell|sel|продавати|Передавати актив іншій особі за гроші або інший актив.|They tried to [sell] the stolen coins.|Вони намагалися продати викрадені монети.
`);
