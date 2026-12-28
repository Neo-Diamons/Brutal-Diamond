# Changelog

## [0.7.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.6.0...v0.7.0) (2026-12-28)


### ⚠ BREAKING CHANGES

* **theming:** setTheme, setMode and followSystemMode no longer load CSS; import the themes and modes your app can show, or brutal-diamond/themes/builtin.css. setMode now stops an active followSystemMode; call followSystemMode or setMode('system') to follow the system again.
* **button:** Button icon no longer reads --padding-icon, and the modern theme no longer sets --button-square-size. Set --button-square-size to choose the side of an icon button.
* **select:** --select-item-check now only turns the mark on; set its shape with --select-item-check-mask. Select and combobox item content is wrapped in one element, so update CSS that targets direct children of an item.
* **theming:** brutal-diamond/font is removed and @fontsource-variable/karla is no longer a peer dependency. Install it and import '@fontsource-variable/karla' instead.

### Features

* **button:** add ghost and link variants ([6012b7e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6012b7e57726e58a3483e985d443b991b6967b65))
* **card:** add an overlay option that lays content over the media ([7b24306](https://github.com/Neo-Diamons/Brutal-Diamond/commit/7b243069c94cf35472b07c671fef7d42459bb8aa))
* **card:** add divided headers, scrolling content and surface tokens ([4148df3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/4148df3b8b01088e8136a955eec53757aa0c6cbd))
* mark controls and surfaces with data-part ([c702d63](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c702d63de2b0b6f90dc58034f490fa20f67c9715))
* **nav-list:** add the NavList component ([56237e2](https://github.com/Neo-Diamons/Brutal-Diamond/commit/56237e21874a6b87396db99c6a86319e4613db82))
* **navbar:** float the shell navbar in the modern theme ([018dc82](https://github.com/Neo-Diamons/Brutal-Diamond/commit/018dc825a60dcd2c732126477c9cce204f4e91fc))
* **select:** take the choices as data with items ([307aade](https://github.com/Neo-Diamons/Brutal-Diamond/commit/307aadeb2493cc3a8f5a3310620614850b1ebbdb))
* **sidebar:** float the sidebar sheet in the modern theme ([8699b02](https://github.com/Neo-Diamons/Brutal-Diamond/commit/8699b02de707ad6e6bdccc8fff8cb54dc2fd409b))
* **theming:** add a radius token per component ([eaa5b34](https://github.com/Neo-Diamons/Brutal-Diamond/commit/eaa5b34bff037c4de8e33c07d671d67a27b0c46f))
* **theming:** add button and tab tokens ([13cea91](https://github.com/Neo-Diamons/Brutal-Diamond/commit/13cea91222b7756896f61dae3fd53bc115e2451a))
* **theming:** add compact density ([bbdaaf3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/bbdaaf3dc0772effea3b6e9ffd9c437ad1cacfbf))
* **theming:** add the modern theme ([6356586](https://github.com/Neo-Diamons/Brutal-Diamond/commit/63565863642bdbbb70fbea0bbb69442d0ae25f7b))
* **theming:** expose component values as tokens ([5c47ba9](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5c47ba90a39ae92b10476d78d4448a0a4ace9b1f))
* **theming:** follow shadcn Nova in the modern theme ([fd00fe4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/fd00fe48fe4625050ec5c6a3bc72e99e746c6ed1))
* **theming:** persist the theme and mode choice ([65729c7](https://github.com/Neo-Diamons/Brutal-Diamond/commit/65729c734b7f9b51c018754bd91bb0339adf52d3))
* **theming:** set the text colour of each accent separately ([d2945bf](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d2945bf54b66ca6d05e0145584cdf7acb6f07aa3))
* **theming:** ship only the themes an app imports ([8444419](https://github.com/Neo-Diamons/Brutal-Diamond/commit/84444191e1038270b1e609706203d5f3899d4eb1))
* **theming:** stop shipping a font import ([60df7b6](https://github.com/Neo-Diamons/Brutal-Diamond/commit/60df7b69c96c5de0607c7987eded5a3c39a109d5))
* **theming:** tighten toasts and video menus in compact density ([cbd6906](https://github.com/Neo-Diamons/Brutal-Diamond/commit/cbd6906b1642ec3f90ebf9855781ca67ee0e9108))


### Bug Fixes

* **accordion:** correct hover underline, chevron and disabled style ([0463b76](https://github.com/Neo-Diamons/Brutal-Diamond/commit/0463b76e29ddc15ee21fc766b9cb3e80740c3490))
* **avatar:** keep accents and emoji whole in initials ([6c0c741](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6c0c741c9ab2bc5b275d6941aba06bdc7535d61a))
* **button:** size icon buttons to match text buttons ([e9eec24](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e9eec247dd36c75a2bfa12f44f9096ecab1409bd))
* **card:** pad the last part of a card despite the narrow probe ([32f9fdd](https://github.com/Neo-Diamons/Brutal-Diamond/commit/32f9fddd56e5bbc82ce02655551ecf14effe1703))
* **card:** replace the camera emoji in the media placeholder ([a0aab78](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a0aab788788ba6027f6a4a574e8e78bd0cd666ef))
* **form:** tighten the gap between multiple selected values ([938e052](https://github.com/Neo-Diamons/Brutal-Diamond/commit/938e0528b3f641b4fa4bdf11be8fda9c61c22fb2))
* **input-number:** accept any decimals without crashing ([d4460ab](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d4460ab99cf9530eb89c55b333d7bd412bb71d29))
* **input-number:** let the field draw the stepper outline ([b8d6e78](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b8d6e781adbd476cd1b3c0ff21a5a26c163499fe))
* **input-number:** round the stepper like its field ([b0f43e4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b0f43e45b0ddc3be6fa3a8c5b578d7129bbef799))
* **input:** align the icon with the field text ([aba7f04](https://github.com/Neo-Diamons/Brutal-Diamond/commit/aba7f049bde75cb46699729dccbc5460538932be))
* **list:** centre an item icon with its label ([aa63e9f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/aa63e9f0f52508780d176568adf932e2879a4487))
* **llms:** list public components under their public names ([3a2510c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3a2510c0cb5d1e62e5b93b05ae4cdcfdc253ee5a))
* **narrow:** avoid firefox scroll-linked effect warning ([12d628a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/12d628a6ed7e5f6347d31ebd8dfb889cd978559b))
* **navbar:** drop the hover highlight on touch ([9017877](https://github.com/Neo-Diamons/Brutal-Diamond/commit/90178776eb66ac3a2d904791bedd4d379a887a15))
* **navbar:** remove the side padding of items ([64e098f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/64e098f1ac695d5491e6814072b723907a795f51))
* **overlay:** keep floating panels clear of offset shadows ([f475af3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/f475af31797ca3db4891ce6002e5819e6fab68c6))
* **overlay:** keep the full size of a popover closed while scaling in ([8ef128f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/8ef128f8033f789f284bf6463282b65d9dd59f63))
* **pagination:** show whole pages for a fractional or NaN page ([0db4181](https://github.com/Neo-Diamons/Brutal-Diamond/commit/0db418113fd4f0faf2fecfb52d08dea4d1771e4a))
* **progress:** show an indeterminate bar for a NaN value ([2a8244d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2a8244dd1422269cc7efb711704c61fd2a6ca8ca))
* **select:** draw the check mark with a mask and align item content ([bee3bac](https://github.com/Neo-Diamons/Brutal-Diamond/commit/bee3bac6ad93ef81c2e98069f6e86ed012495445))
* **select:** grow items to fit content taller than one line ([317191f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/317191fe15c7f93c3cf53a85dd3f069994028e30))
* **shell:** keep sheets clear of a floating navbar ([8d9b080](https://github.com/Neo-Diamons/Brutal-Diamond/commit/8d9b080976890876d42cbdca419493f4638eaf0a))
* **sidebar:** let selects fill the sidebar ([63ce20a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/63ce20a7181484b2a01bc83cd76dec1a1c5606d2))
* **sidebar:** start the sheet closed without an open prop ([70c032a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/70c032afab0c8b86d049dd5711a54df3a597a1e3))
* **slider:** keep the shown value and fill inside the range ([a60f7c2](https://github.com/Neo-Diamons/Brutal-Diamond/commit/a60f7c2e996d6dd5e62fdaa977f78eea969c7727))
* **storybook:** remove incomplete snippet warnings from link and form ([44c1cc1](https://github.com/Neo-Diamons/Brutal-Diamond/commit/44c1cc12e43e161cb3215810d30dafcda3409618))
* **storybook:** stop the base theme flashing on load ([0c675be](https://github.com/Neo-Diamons/Brutal-Diamond/commit/0c675be4f75ef686c6b1e47a912da8d012cf0921))
* **table:** draw the sort indicators as icons ([023bd9b](https://github.com/Neo-Diamons/Brutal-Diamond/commit/023bd9be7424c89913c362c07f975c7575513664))
* **theme:** raise link contrast in neo-brutalism dark ([d9e4724](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d9e47248bddcc11c20b1ff27c13d36acf2636b95))
* **theming:** hide the tap highlight of mobile browsers ([75ef2b3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/75ef2b3eb9f1740eb00dd33eafd31eb51064a7bf))
* **theming:** round modern toasts less ([9b6c701](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9b6c70174c8a48f5213f8f0b8c26cc60c2ea397e))
* **theming:** space card and popover content clear of shadows ([fe7e7d5](https://github.com/Neo-Diamons/Brutal-Diamond/commit/fe7e7d54e3bed7636210a708d96870d5856b7257))
* **theming:** use a chevron for selects in neo-brutalism ([715f85a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/715f85a0ef69740734cc0008db7a3c609ae2ae24))
* **toast:** draw the status and dismiss marks as icons ([5aebc8d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5aebc8d3ac694ce4fcf9b3f7a8d5f4a4c26d17c3))
* **toast:** keep very long and NaN durations from dismissing at once ([31bde3d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/31bde3da6b22b54756057b9284c5ae6036c2a981))


### Performance Improvements

* **card:** batch the layout reads of mounting cards ([02d71d3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/02d71d3cf212129a0c76e7831570df26756cdfa7))
* **menu:** render the items when the menu first opens ([53ebdc4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/53ebdc459b0c0af6ce14fedf832f01fabf9e9168))
* **select:** apply item labels in one pass when mounting long lists ([361afde](https://github.com/Neo-Diamons/Brutal-Diamond/commit/361afdea925d10838bde9c3bdd71874c923eabd7))
* **virtual-grid:** skip the end distance without onreachend ([900a1d9](https://github.com/Neo-Diamons/Brutal-Diamond/commit/900a1d9219a84c8fb7e9328a0f4c8a77ab7f2544))

## [0.6.0](https://github.com/Neo-Diamons/Brutal-Diamond/compare/v0.5.0...v0.6.0) (2026-12-25)


### ⚠ BREAKING CHANGES

* the single-text props are removed. Pass the text in messages instead: label (Spinner, Toaster, Sidebar.Toggle), dismissLabel (Toast), emptyMessage (Combobox.Content), and triggerLabel, title, description, confirmLabel and cancelLabel (Confirmation). See docs/upgrading.md.
* **deps:** svelte 5.56 or later is now required (was 5.29). Update svelte in your project.
* **card:** Card, Tabs and Table now change layout below their breakpoint tokens. Set --card-breakpoint, --tabs-breakpoint and --table-breakpoint to 0px to keep the previous layout at every width.
* **layout:** the narrow layout (navbar, floating sidebar, scrim) now needs JavaScript or the narrow prop; a shell rendered on the server starts wide and pages without scripts stay wide. To move the breakpoint, set --layout-breakpoint on the shell or an ancestor.
* **layout:** a Sidebar.Root nested in another Sidebar.Root now throws. Wrap the inner Sidebar.Root in its own Shell.Root.
* **card:** Card.Root has no outer margin and the --card-margin token is removed. Space cards with gap on their container, or add a margin-bottom of your own.
* **typography:** H1, H2, H3 and P have no outer margin and the --margin-text-* tokens are removed. Space siblings with gap on their container, or add a margin-bottom of your own.
* **rail:** a rail button now reports the section on display with aria-pressed="true" instead of aria-current="true", and a link is only marked aria-current="page" through active. Update selectors and tests that read aria-current on a rail button; see docs/upgrading.md.
* **shell:** on a shell narrower than 40rem the sidebar now floats over the main content instead of sitting beside it. Make the shell at least 40rem wide to keep it beside the content.
* **button:** Button no longer fills the width of its container and no longer sets margin-bottom: var(--margin-button). To keep the old layout, set width: 100% and margin-bottom: var(--margin-button) on it with your own class. See docs/upgrading.md.

### Features

* **avatar:** add Avatar component ([2a25a53](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2a25a5312455e2c208e1bc237e4914411966ced6))
* **button:** add sm and lg sizes ([f32f6f8](https://github.com/Neo-Diamons/Brutal-Diamond/commit/f32f6f8122d630b35cd4ac14f02c3ab16a068d6c))
* **button:** size buttons by their content ([85f0a2a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/85f0a2a757feb36634bf1eed44438ee770cbf027))
* **card:** adapt card, tabs and table to their own width ([0ceefa5](https://github.com/Neo-Diamons/Brutal-Diamond/commit/0ceefa5f345099abb140bdf4c6ac2d525ba4e739))
* **card:** add a horizontal orientation ([e124786](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e124786bc55fa5fc0d9308eb3349826992854baf))
* **card:** add link cards and header actions, drop the outer margin ([9c695f7](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9c695f759e27efba95ecb01449f8ea3c485332de))
* **combobox:** add multiple selection ([3187301](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3187301999408ef296ea7584e41370a160eb22f8))
* **dialog:** add a size prop ([5034dd1](https://github.com/Neo-Diamons/Brutal-Diamond/commit/5034dd17fececf3ec632152ef1c592e624781fe8))
* **drawer:** add Drawer primitive ([978cc5a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/978cc5ad2c6bee1e378b78c712ca2c287d40dd59))
* **field:** make the label optional ([77284b3](https://github.com/Neo-Diamons/Brutal-Diamond/commit/77284b3919c379269f11dbdd761e6e8a350facae))
* **form:** type the value of select, combobox and radio group ([1a2e0b1](https://github.com/Neo-Diamons/Brutal-Diamond/commit/1a2e0b168f6e127f8a0ecd33eec45544553caf3d))
* **input:** add a show/hide toggle for password fields ([6de97d9](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6de97d9aa74a145e2b60d7622f6ed51a7c10f863))
* **kbd:** add Kbd component ([3cfdda4](https://github.com/Neo-Diamons/Brutal-Diamond/commit/3cfdda4f0052ba8314183249eb38d3f7de0c157a))
* **link:** add a plain variant ([dadba2a](https://github.com/Neo-Diamons/Brutal-Diamond/commit/dadba2a08501c868d6bd3e813ac2d01272c0cc42))
* make built-in texts translatable ([91befcf](https://github.com/Neo-Diamons/Brutal-Diamond/commit/91befcf42360667c4fdb84d815f0f09801d00980))
* **menu:** add labels, checkbox and radio items and sub-menus ([65a7c8c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/65a7c8cca70ca4fc0f37d3f3d58d2367ece50699))
* **navbar:** add Navbar primitive ([b825615](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b825615938f529b1fb91fcbf2b60085974d2fec4))
* **rail:** toggle the sidebar from a rail item ([c5d15aa](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c5d15aa014d511e5b3a61c9f5c733eafc77c145d))
* **select:** add multiple selection ([7d31b2d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/7d31b2dbfdab0dbdb0cd6d77bb38dc8bc92b97eb))
* **sheet:** add Sheet primitive ([9151054](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9151054f8fc21427681bfd52868b4817ed61f5a5))
* **shell:** float the sidebar over the content on a narrow shell ([ed84b77](https://github.com/Neo-Diamons/Brutal-Diamond/commit/ed84b7771e7c34ab48414d1231fb44c6165f8e31))
* **shell:** make the floating sidebar modal and add an open prop ([97240e5](https://github.com/Neo-Diamons/Brutal-Diamond/commit/97240e54ae0aa3c5c70eea72a95da0324a2016f3))
* **shell:** open the sidebar in a sheet when the shell has a navbar ([33bdadb](https://github.com/Neo-Diamons/Brutal-Diamond/commit/33bdadb3085fa3fe32cc206535b2d6fc60a599b5))
* **shell:** show a navbar in place of the rail on a narrow shell ([6c4b15d](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6c4b15d8f3fd0db99735f8c19da1a64977d5d0e4))
* **spinner:** mute the ring inside disabled elements ([1477827](https://github.com/Neo-Diamons/Brutal-Diamond/commit/14778276797f75834a8ed84e5e10bba198f28412))
* **spinner:** show the label below the ring with showLabel ([e92dd47](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e92dd475d01c5dcf1dcbd49faee2bd743268a544))
* **typography:** drop the outer margin of headings and paragraphs ([e42c50b](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e42c50b648a6f848c7405658c9812bb864e12075))
* **utils:** add trackNarrow and getNarrow ([22af8bf](https://github.com/Neo-Diamons/Brutal-Diamond/commit/22af8bf145de0e06d5427aac103147ab61f2c830))
* **video:** add Video, VideoPlayer and VideoMenu primitives ([b57ec82](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b57ec8283bf9aadb52e31c6aa324c1b3fecc1713))
* **virtual-grid:** add VirtualGrid ([7ef6d65](https://github.com/Neo-Diamons/Brutal-Diamond/commit/7ef6d65dff02a5de0e8349f5c31d82c8490514c1))
* **virtual-list:** add VirtualList ([fbb791f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/fbb791f161da1a8cd76fd115a60a094f6ed5b645))


### Bug Fixes

* **button:** make hover and press visible in base and outline themes ([c681b30](https://github.com/Neo-Diamons/Brutal-Diamond/commit/c681b309e87ee240f0f5cd9bd95085d1fa010282))
* **card:** keep flush footer buttons inside the card border ([63e523f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/63e523f9bfbad115963c2ab13fa55a822dde162e))
* **combobox:** let one input reword the name of its chips ([6d06434](https://github.com/Neo-Diamons/Brutal-Diamond/commit/6d06434296be6fa9f5f967028a53fd122c203827))
* **confirmation:** call onconfirm once on repeated clicks ([625d39e](https://github.com/Neo-Diamons/Brutal-Diamond/commit/625d39e0a7dde9c2e0036f981eb27124dd034ac8))
* **form:** allow checkbox, switch and toggles without a bound value ([27be3ca](https://github.com/Neo-Diamons/Brutal-Diamond/commit/27be3ca6020254610d708bf74c7a97faf1bcd777))
* **form:** keep numbers and sizes in reading order right to left ([971e75f](https://github.com/Neo-Diamons/Brutal-Diamond/commit/971e75f135dcef947789e92cf38c92e204098c72))
* **layout:** measure the shell breakpoint in script and expose --layout-breakpoint ([94cbf5c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/94cbf5c03a87596c644f22d1ef9ac98279eae15a))
* **layout:** support nested shells and reject nested sidebars ([b500441](https://github.com/Neo-Diamons/Brutal-Diamond/commit/b5004417f5f70a102a34686e2a02e5015271fa32))
* **lint:** pin the tsconfig root and skip linked worktrees ([75fc0cf](https://github.com/Neo-Diamons/Brutal-Diamond/commit/75fc0cff93af9fc5e94c4d8e34b08b29fc95a6b5))
* mirror pagination and sidebar icons right to left ([cc79ac6](https://github.com/Neo-Diamons/Brutal-Diamond/commit/cc79ac6615dd6fd72ba9d913e1f8129fd698b622))
* **navbar:** draw one border between adjacent current items ([f1ee676](https://github.com/Neo-Diamons/Brutal-Diamond/commit/f1ee6763742138ff17296bfbe046815a734cd762))
* **popover:** follow the text direction in popover and menu placements ([26fe86c](https://github.com/Neo-Diamons/Brutal-Diamond/commit/26fe86cf97aa415def17d25551d9c77c64a384ec))
* **progress:** run the indeterminate bar towards the left in rtl ([40be54b](https://github.com/Neo-Diamons/Brutal-Diamond/commit/40be54b607585c612788da39bd0ee60bc77f925d))
* **shell:** keep a narrow shell with a navbar usable without scripts ([19e7a82](https://github.com/Neo-Diamons/Brutal-Diamond/commit/19e7a82ff7a7f60b28436cdd7a1d7e8487d8c31d))
* **skeleton:** hide the parts a skeleton left visible ([d465829](https://github.com/Neo-Diamons/Brutal-Diamond/commit/d465829f46b2d9d66e1799b590ed5b243213af83))
* **theme:** follow the button hover colour in accordion, select, table and toast ([9fc9377](https://github.com/Neo-Diamons/Brutal-Diamond/commit/9fc9377650c041834cd5800a6ff357c1fe8dd535))
* **theming:** mirror sideways shadows right to left ([4e58def](https://github.com/Neo-Diamons/Brutal-Diamond/commit/4e58def6fda005b362be0342921300c2323bb2b3))
* **toast:** show and slide toasts at the inline end ([2dca823](https://github.com/Neo-Diamons/Brutal-Diamond/commit/2dca8238c39e7734d903edb40440535ec18d601f))
* **video:** correct the player right to left ([e376923](https://github.com/Neo-Diamons/Brutal-Diamond/commit/e37692316d3e7660ff3ce8e050233269e24eb77b))


### Build System

* **deps:** require svelte 5.56 ([836f0fe](https://github.com/Neo-Diamons/Brutal-Diamond/commit/836f0fe5bf5f179ddb7d342c1d392e638dc1f0a2))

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
