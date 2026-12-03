// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// https://astro.build/config
export default defineConfig({
	site: 'https://mips-web.vercel.app',
	integrations: [
		starlight({
			title: 'DOOM on our MIPS',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/Branch-to-Hell/mips' }],
			customCss: ['./src/styles/custom.css'],
			// Doom first: it's what people come for. The course report (the graded part) follows,
			// in the order it was presented: the professor's spec, the Game of Life, then Doom.
			sidebar: [
				{
					label: 'Doom',
					items: [
						{ label: 'How Doom runs', slug: 'doom' },
						{ label: 'Run it yourself', link: '/reproduce/#doom' },
					],
				},
				{
					label: 'The course project',
					items: [
						{ label: 'Objectives and scope', slug: 'objectives' },
						{
							label: '1. The processor',
							collapsed: true,
							items: [
								{ label: 'Instruction set', slug: 'isa' },
								{ label: 'Datapath and control', slug: 'datapath' },
								{ label: 'Pipeline and hazards', slug: 'pipeline' },
								{ label: 'Memory and I/O', slug: 'memory-io' },
							],
						},
						{
							label: '2. Software',
							collapsed: true,
							items: [
								{ label: 'Assembler', slug: 'assembler' },
								{ label: 'Graded algorithm', slug: 'algorithm' },
							],
						},
						{
							label: '3. Tests',
							collapsed: true,
							items: [{ label: 'Tests and traces', slug: 'tests' }],
						},
						{
							label: '4. Demos',
							collapsed: true,
							items: [{ label: 'Game of Life', slug: 'game-of-life' }],
						},
						{
							label: '5. Wrap-up',
							collapsed: true,
							items: [
								{ label: 'How to reproduce', slug: 'reproduce' },
								{ label: 'Project management and AI use', slug: 'management' },
								{ label: 'References', slug: 'references' },
								{ label: 'Individual conclusions', slug: 'conclusions' },
							],
						},
					],
				},
			],
		}),
	],
});
