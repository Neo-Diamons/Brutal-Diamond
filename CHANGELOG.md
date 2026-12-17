# Changelog

## [0.6.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.5.0...v0.6.0) (2026-12-17)


### ⚠ BREAKING CHANGES

* **button:** Button no longer fills the width of its container and no longer sets margin-bottom: var(--margin-button). To keep the old layout, set width: 100% and margin-bottom: var(--margin-button) on it with your own class. See docs/upgrading.md.

### Features

* **avatar:** add Avatar component ([2a25a53](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2a25a5312455e2c208e1bc237e4914411966ced6))
* **button:** size buttons by their content ([85f0a2a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/85f0a2a757feb36634bf1eed44438ee770cbf027))
* **drawer:** add Drawer primitive ([978cc5a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/978cc5ad2c6bee1e378b78c712ca2c287d40dd59))
* **kbd:** add Kbd component ([3cfdda4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3cfdda4f0052ba8314183249eb38d3f7de0c157a))
* **menu:** add labels, checkbox and radio items and sub-menus ([65a7c8c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/65a7c8cca70ca4fc0f37d3f3d58d2367ece50699))
* **video:** add Video, VideoPlayer and VideoMenu primitives ([b57ec82](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b57ec8283bf9aadb52e31c6aa324c1b3fecc1713))


### Bug Fixes

* **button:** make hover and press visible in base and outline themes ([c681b30](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c681b309e87ee240f0f5cd9bd95085d1fa010282))
* **card:** keep flush footer buttons inside the card border ([63e523f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/63e523f9bfbad115963c2ab13fa55a822dde162e))
* **confirmation:** call onconfirm once on repeated clicks ([625d39e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/625d39e0a7dde9c2e0036f981eb27124dd034ac8))
* **skeleton:** hide the parts a skeleton left visible ([d465829](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d465829f46b2d9d66e1799b590ed5b243213af83))
* **theme:** follow the button hover colour in accordion, select, table and toast ([9fc9377](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9fc9377650c041834cd5800a6ff357c1fe8dd535))

## [0.5.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.4.0...v0.5.0) (2026-12-14)


### ⚠ BREAKING CHANGES

* **styles:** --shadow-sm, --shadow-card and --shadow-card-focus are renamed --shadow-control, --shadow-raised and --card-focus-shadow. Rename the tokens you override, see docs/upgrading.md.
* **styles:** many CSS custom properties are renamed and four unused ones are removed, for example --radius-sharp is now --radius, --padding-card is now --card-padding and --gap-form is now --form-gap. Rename the tokens you override using the table in docs/upgrading.md.
* **card:** the split prop of Card.Footer and Confirmation is now flush. Replace split with flush.

### Features

* **card:** add ratio and fit props to Card.Media ([77f511c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/77f511c7212a23f277b190c95915ba4d9f2782a2))
* **feedback:** add Progress ([a9db54a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a9db54a848ddb77aa131835c227494700bd70cc8))
* **feedback:** add Skeleton ([ebcfa8a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/ebcfa8ac7067fdcf1dc8c6b7073772dd4c0a91f5))
* **feedback:** add Spinner ([e198022](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e198022a587fc52cc7c9565eab34bc5b7b927c51))
* **form:** add a slider dropdown to InputNumber ([fec301e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/fec301eaba751247fb073fdce86e7791090ea3ec))
* **form:** add Field and Form ([a4ca2eb](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a4ca2eb37f2ef567e4d28ef19cb5ce73d6a2a00e))
* **form:** add InputNumber ([3ffa00c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3ffa00ca2b5acbf4763f8724b3c58f453ea2d6c9))
* **form:** add Slider ([c82f591](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c82f5914500965046a4a888daf5c1477c65a854b))
* **form:** group InputNumber digits while typing and clean pastes ([4adc0df](https://github.com/Neo-Diamons/Brutal-Diamond/commit/4adc0df5242ae146314a9d8b8c52463f367523d4))
* **form:** style the invalid state of every control ([d4e7566](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d4e75661d35bc8a3f0a9fa1efefdc12709a2f98e))
* **navigation:** add Pagination ([b23d2fc](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b23d2fc3ec7d0f3ffb387ab6db95c6bf6f12e142))
* **table:** add Table component ([06b1fb4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/06b1fb4dd489ed8487f058c336b4c5e5e0e01b4f))
* **theming:** set the Spinner thickness per theme ([e02b890](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e02b890da2471b1285a4f4b61878db713372f650))
* **theming:** style Progress in neo-brutalism ([857cd28](https://github.com/Neo-Diamons/Brutal-Diamond/commit/857cd28bb91f89787d8706e17300c96fe1c8ebcc))
* **theming:** style Skeleton in neo-brutalism ([92a4877](https://github.com/Neo-Diamons/Brutal-Diamond/commit/92a4877bcfd212cca23460c512b59ed464a70055))
* **utils:** add setLocale and getLocale for a default number locale ([1fa8639](https://github.com/Neo-Diamons/Brutal-Diamond/commit/1fa8639182a57939da40e1139bfac2a199c6598f))


### Bug Fixes

* **card:** rename split to flush and fix footer layout across themes ([6d695e1](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6d695e1a19c1f9ca5849dc7912f4d90c70a461da))
* **pagination:** skip the current page when tabbing ([26181e8](https://github.com/Neo-Diamons/Brutal-Diamond/commit/26181e8735f54fc8b2d39c0bcc729204233b4ad2))
* **slider:** keep the track in place when the value is shown ([fbe38c4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/fbe38c4ee9e206dca8387363899f84814557ce7c))
* **theming:** drop the active item outline in neo-brutalism ([a85c546](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a85c5467574c5a1b8d9d1bf608507906819f5d43))


### Code Refactoring

* **styles:** rename the shadow tokens by role ([3191f89](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3191f8921edbbdb25ef37844c61ddda1491d9188))
* **styles:** rename tokens to one naming rule and drop unused ones ([8603e1e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/8603e1e2e90bed388d4127c32d1a2e48d3d5c109))

## [0.4.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.3.0...v0.4.0) (2026-12-12)


### Features

* **popover:** add start and end placements ([ccca3f4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/ccca3f4ff4d6995162bebd0fdc91eeaceab95914))
* **theme:** follow the system colour scheme ([76f63a7](https://github.com/Neo-Diamons/Brutal-Diamond/commit/76f63a76a308a379c6ce6708f25eb71fabc7f6b5))


### Bug Fixes

* **button:** show the focus shadow on keyboard focus ([2406acc](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2406acc21bbb42e268846130dee3a6602f6a5e16))
* **card:** show the focus shadow when its tab panel has keyboard focus ([43f5872](https://github.com/Neo-Diamons/Brutal-Diamond/commit/43f58724a276416d86a1205919ab23cc8bc8d729))
* **form:** show the focus shadow on keyboard focus ([1a860fd](https://github.com/Neo-Diamons/Brutal-Diamond/commit/1a860fd100ada970d8fa519781ab24041d244e2a))
* **layout:** show the focus shadow on scrollable regions and links ([4e97463](https://github.com/Neo-Diamons/Brutal-Diamond/commit/4e9746300f41978e66efd05c4bfe4b0405723909))
* **menu:** grow the panel from the trigger edge along its own axes ([a97a56e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a97a56e445c23bd4fff2b279607b2b9c7ef81c76))
* **popover:** use the flat shadow and even padding ([cd0f4bb](https://github.com/Neo-Diamons/Brutal-Diamond/commit/cd0f4bbb11b9413b41e092935fe8bb9b338810a8))
* **select:** show the list as a top-layer popover so it is not clipped ([87ebfbd](https://github.com/Neo-Diamons/Brutal-Diamond/commit/87ebfbdf33d767b662edc590e1818558436eacca))
* show the focus shadow on keyboard focus in disclosure and list primitives ([5daf306](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5daf30605b78f1070d351236f6595a8c7680c6cb))
* **switch:** slide the thumb towards the inline end in rtl ([6959956](https://github.com/Neo-Diamons/Brutal-Diamond/commit/69599564a8f07ad919cc90882b0e58680b2453ce))
* **tabs:** show the focus shadow on keyboard-focused panels ([82b14f5](https://github.com/Neo-Diamons/Brutal-Diamond/commit/82b14f528cf7d32abeafc2769791d6017c038dc0))
* **theme:** keep the focus ring visible on filled elements ([3b6c144](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3b6c1440f415f19cd03b9c36a02812fd47ad0726))
* **toast:** shrink the countdown bar towards the inline start in rtl ([f4ca4d2](https://github.com/Neo-Diamons/Brutal-Diamond/commit/f4ca4d272e4cbb6663f7d5d8a5327e2b0e2f1c61))
* use logical properties for alignment and offsets in rtl ([c297c97](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c297c97bfc7b8a9de51d37ff9e3de6a2848c9480))

## [0.3.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.2.0...v0.3.0) (2026-12-10)


### ⚠ BREAKING CHANGES

* the Select export is replaced by the Select.Root compound parts.
* parts are now namespaced (Card.Header, Accordion.Item, Tabs.Tab, List.Item) and the flat exports are removed.
* styles.css no longer bundles neo-brutalism and the default theme is now base. Import brutal-diamond/themes/neo-brutalism.css or call setTheme('neo-brutalism') to keep the previous look.

### Features

* **accordion:** add an --accordion-chevron-color token ([c027abe](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c027abe91d6cc314c3e823fae846c857d1480625))
* add a --text-transform token for uppercase labels ([d35463d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d35463d7289b5f11364dfa2d275f87421ac4cd9f))
* add Checkbox ([84f8571](https://github.com/Neo-Diamons/Brutal-Diamond/commit/84f857166c586c428acff780de68f53260e3c32a))
* add Combobox ([523a8cc](https://github.com/Neo-Diamons/Brutal-Diamond/commit/523a8cc307af4a608588493336fafd222223d955))
* add compound Select parts with a custom listbox ([45d5376](https://github.com/Neo-Diamons/Brutal-Diamond/commit/45d537686513530794cccd276c16a60b7b0c722d))
* add disabled, separator and switch thumb colour tokens ([35c659b](https://github.com/Neo-Diamons/Brutal-Diamond/commit/35c659be9f3c4770a5eb1677377478ded2f0ec7c))
* add motion tokens and state transitions ([d5bd9ea](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d5bd9ea961dcb25fa04df0b57a19f76c8a1778c0))
* add Popover ([2ba10ab](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2ba10ab2547ab94f64ec951506e175043b8e912d))
* add Radio ([eef32a6](https://github.com/Neo-Diamons/Brutal-Diamond/commit/eef32a664ab5f8170d8ee2a4f02a797ffe2b5a36))
* add Separator ([adb8737](https://github.com/Neo-Diamons/Brutal-Diamond/commit/adb873715deb4743c46fc151fdf3fa1d80f72c02))
* add Switch ([e0e1e21](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e0e1e2172a22e4676270ccbc136194aea157ebfe))
* add Tooltip ([eecd3a4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/eecd3a419cbed59b6d8c37c57861e2869ba9cdab))
* animate dialog, popover and tooltip exits ([f0ec6c7](https://github.com/Neo-Diamons/Brutal-Diamond/commit/f0ec6c702582ab10c0bc7c1047598007af7fefab))
* **badge:** read --button-filled-border-color on filled variants ([1eb90f4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/1eb90f405ee46d352f0a16287950a04aad9e063b))
* **button:** add outline and secondary hover colour tokens ([230baad](https://github.com/Neo-Diamons/Brutal-Diamond/commit/230baaddce32844845e5c24375abd16091ad2986))
* **button:** add shadow, colour fade, hover filter, min height and wrapping tokens ([5dddaa0](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5dddaa0371f2073fe51ed406a58798261f173836))
* **input:** add an icon slot ([3e65964](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3e65964d0d1abc27f99fb1655c5179e8f00a417f))
* **layout:** add --layout-rail-* tokens for rail icon colours ([b03a123](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b03a123ef59482995ff99b871cbe89ba502961f3))
* **layout:** add an icon snippet to Sidebar.Group ([00ff6ce](https://github.com/Neo-Diamons/Brutal-Diamond/commit/00ff6ce17d8e1c5cb0db163b5922e3dac50661d2))
* **layout:** add Rail.Group ([4f78042](https://github.com/Neo-Diamons/Brutal-Diamond/commit/4f78042846dc571707597f1b24e04a69e2122d1f))
* **layout:** add Shell, Rail and Sidebar app shell ([7ca21e6](https://github.com/Neo-Diamons/Brutal-Diamond/commit/7ca21e6e9dd3bb50816043724339a04a2e0d896c))
* **layout:** add sidebar group title colour, font and tracking tokens ([959a30b](https://github.com/Neo-Diamons/Brutal-Diamond/commit/959a30b3acf0284fb4349429446d2c4d674f657d))
* **list:** add --list-content-display, -align and -gap tokens ([69725af](https://github.com/Neo-Diamons/Brutal-Diamond/commit/69725af8020079fd876486cde2b88d8af4106dac))
* **list:** add a --list-current-border token ([8c17255](https://github.com/Neo-Diamons/Brutal-Diamond/commit/8c1725568d34afcd59e6f3babc327a9c99a5bc60))
* **list:** add a disabled state to List.Item ([9434c9d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9434c9d7115fd7a033dfb6c9e039dd289012219b))
* make base the default theme and load neo-brutalism on demand ([d6a82ce](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d6a82ced6eb2abccf26272384663a0f4b60b31c5))
* **menu:** add Menu with Root, Trigger, Content, Group and Item ([431acdc](https://github.com/Neo-Diamons/Brutal-Diamond/commit/431acdc51a56cc09d833b8d951b444689da9f56e))
* **radio:** add --radio-radius and --radio-dot tokens ([202d4f1](https://github.com/Neo-Diamons/Brutal-Diamond/commit/202d4f16160ebd7ca10d60c06143ca94f9b41d19))
* round list items, notices and toasts with --radius-sharp ([961e366](https://github.com/Neo-Diamons/Brutal-Diamond/commit/961e3667df753d3cd475c1a93c4acc8289cd990c))
* **select:** add typeahead, search and shared panel ([1776150](https://github.com/Neo-Diamons/Brutal-Diamond/commit/1776150c11880c6e247885b80fe404d46bb458e7))
* **select:** highlight the active item ([5a1b665](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5a1b6651403b4dc069841900e89e5e0209e27b7d))
* **tooltip:** add a --tooltip-max-width token ([3e653d9](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3e653d9eb13563ae6bc38c48a59816d64ec9bb20))
* use compound parts for Card, Accordion, Tabs and List ([d026f5c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d026f5c093389181194835c20f236e9b3defc2df))


### Bug Fixes

* **card:** tighten the space between header and content ([c538755](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c5387559f8b9144468591a11cbd365f15db4a678))
* **combobox:** name Combobox.Root in missing-root errors ([7f6f09e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/7f6f09e23ff505c958a4eb240d9567455f3213d2))
* keep context keys stable across hot reloads ([9e24bff](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9e24bff05498fab54ec4bf4dac992cc577402b20))
* **select:** cap the width of selects ([363cf24](https://github.com/Neo-Diamons/Brutal-Diamond/commit/363cf24840695e8303806c5d100ff2f4e4dc1ff2))
* **select:** collapse the closed panel so it adds no scroll height ([78736f8](https://github.com/Neo-Diamons/Brutal-Diamond/commit/78736f8f3e8a050de37f8b225b023f654c600dce))
* **select:** skip item handlers when disabled ([0c7fbda](https://github.com/Neo-Diamons/Brutal-Diamond/commit/0c7fbdaf1950e5577dc6aa434280a3849150ff80))
* **tabs:** stop warning about duplicates that exist only mid-update ([62c855c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/62c855cc5c6966f6eb1d185f2d63d27c569f83ab))
* **theme:** make neo-brutalism dark mode a real dark theme ([3f85d59](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3f85d595b3075e56b35fe21a6cff7d2653d4a48b))
* **toast:** use animation pending flag in story settle helper ([c666855](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c66685523fdde13fe008bd28ab1f56bfe6e408a7))

## [0.2.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.1.1...v0.2.0) (2026-11-12)


### Features

* **accordion:** add Accordion primitive ([5deb558](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5deb55866201903d93da5dbf4220ce6e71b55a30))
* **badge:** add Badge primitive ([cf5087d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/cf5087d918c612e99316869b5c71ff9ede7ae3d9))
* **button:** style aria-selected and secondary pressed state ([54c058c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/54c058cb60880712f1e04a2117f88f5c865fea43))
* **input-file:** add InputFile primitive ([b4e3144](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b4e3144edc3d8d94cd0f42f259d826e112e93bad))
* **tabs:** add Tabs primitive ([c008172](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c00817243c9110a3176d5497a722531ea701e694))


### Bug Fixes

* drop import.meta.env for dependency-free dev check ([2c25338](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2c253385132cefa65a75a0d85eebb6e278aab0c4))

## [0.1.1](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.1.0...v0.1.1) (2026-11-10)


### Features

* **button:** size inline svg icons without growing height ([b1485c2](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b1485c256cc596d8296ef58813e78d791be83d69))


### Bug Fixes

* **release:** match existing v0.1.0 tag without component prefix ([d74dff3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d74dff3abe47f1ac1ae06cf58f8aae5fadc1a6cc))
