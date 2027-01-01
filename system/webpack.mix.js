const mix = require('laravel-mix');


/*
 |--------------------------------------------------------------------------
 | Mix Asset Management
 |--------------------------------------------------------------------------
 |
 | Mix provides a clean, fluent API for defining some Webpack build steps
 | for your Laravel application. By default, we are compiling the Sass
 | file for the application as well as bundling up all the JS files.
 |
 */

const MomentLocalesPlugin = require('moment-locales-webpack-plugin');
const { CleanWebpackPlugin } = require('clean-webpack-plugin');
const dartSass = require('sass');


mix.js('resources/src/main.js', 'public').js('resources/src/login.js', 'public')
    .vue();

    mix.webpackConfig({
        output: {
          
            filename:'js/[name].min.js',
            chunkFilename: 'js/bundle/[name].[hash].js',
          },
        module: {
            rules: [
                {
                    // barcode reader of the camera scanner, served from our own site
                    test: /\.wasm$/,
                    type: 'asset/resource',
                    generator: { filename: 'js/bundle/[name].[hash][ext]' },
                },
            ],
        },
        plugins: [
            new MomentLocalesPlugin(),
            new CleanWebpackPlugin({
                cleanOnceBeforeBuildPatterns: ['./js/*']
              }),
        ]
    });

mix.override((webpackConfig) => {
    const applyDartSass = (rules = []) => {
        rules.forEach((rule) => {
            if (rule.oneOf) {
                applyDartSass(rule.oneOf);
            }

            const uses = Array.isArray(rule.use) ? rule.use : [];
            uses.forEach((use) => {
                if (use && use.loader && use.loader.includes('sass-loader')) {
                    use.options = {
                        ...(use.options || {}),
                        implementation: dartSass,
                    };
                }
            });
        });
    };

    applyDartSass(webpackConfig.module.rules);
});
