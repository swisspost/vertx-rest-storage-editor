module.exports = function(grunt) {
    var path = require('path');

    // grunt configuration
    grunt.initConfig({
        pkg: grunt.file.readJSON('package.json'),
        // clean up build folders
        clean: {
            options: { force: true },
            build: ['vendor/**', '<%= pkg.name %>-*.zip'],
            crushStage: ['.grunt-crush-stage']
        },
        copy: {
            vendor: {
                files: [
                    {expand: true, cwd: 'node_modules/jquery/dist', src: ['jquery.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/jquery-toast-plugin/dist', src: ['jquery.toast.min.css', 'jquery.toast.min.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/jquery-ui-dist', src: ['jquery-ui.*', 'images/*'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/jquery.cookie', src: ['jquery.cookie.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/validate-js', src: ['validate.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/ace-builds/src-min', src: ['ace.js', 'mode-html.js', 'mode-javascript.js',
                            'mode-json.js', 'mode-css.js', 'mode-markdown.js', 'ext-searchbox.js', 'worker-json.js'], dest: 'vendor/ace'},
                    {expand: true, cwd: 'node_modules/tv4', src: ['tv4.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/bootstrap/dist/js', src: ['bootstrap.js'], dest: 'vendor'},
                    {expand: true, cwd: 'node_modules/bootstrap/dist', src: ['fonts/**', 'css/bootstrap.min.*'], dest: 'vendor/bootstrap'},
                    {expand: true, cwd: 'node_modules/bootstrap3-dialog/dist', src: ['**/*.min.*'], dest: 'vendor/bootstrap3-dialog'},
                    {expand: true, cwd: 'node_modules/jstree/dist', src: ['**/*.js'], dest: 'vendor/jstree'},
                    {expand: true, cwd: 'node_modules/font-awesome', src: ['css/*.min.css', 'css/*.map', 'fonts/**'], dest: 'vendor/font-awesome'},
                ]
            },
            crushSettings: {
                options: {
                    process: function(contents) {
                        return contents.replace("homeUrl: '/eagle'", "homeUrl: '/nemo'");
                    }
                },
                files: [
                    {src: ['app/js/rest-editor.settings.js'], dest: '.grunt-crush-stage/app/js/rest-editor.settings.js'}
                ]
            }
        },
        karma: {
            unit: {
                configFile: 'test/karma.conf.js',
                singleRun: true
            }
        },
        compress: {
            main: {
                options: {
                    archive: '<%= pkg.name %>-<%= pkg.version %>-eagle.zip'
                },
                files: [
                    {src: ['editor.html', 'index.html', 'package.json', 'README.md'], dest: ''},
                    {src: ['app/**'], dest: ''},
                    {src: ['vendor/**'], dest: ''}
                ]
            },
            crush: {
                options: {
                    archive: '<%= pkg.name %>-<%= pkg.version %>-crush.zip'
                },
                files: [
                    {src: ['editor.html', 'index.html', 'package.json', 'README.md'], dest: 'server/apps/web/rest-editor/'},
                    {src: ['app/**', '!app/js/rest-editor.settings.js'], dest: 'server/apps/web/rest-editor/'},
                    {expand: true, cwd: '.grunt-crush-stage', src: ['app/js/rest-editor.settings.js'], dest: 'server/apps/web/rest-editor/'},
                    {src: ['vendor/**'], dest: 'server/apps/web/rest-editor/'}
                ]
            }
        }
    });

    // load plugins
    grunt.loadNpmTasks('grunt-contrib-clean');
    grunt.loadNpmTasks('grunt-contrib-copy');
    grunt.loadNpmTasks('grunt-contrib-compress');
    grunt.loadNpmTasks('grunt-karma');

    // default tasks
    grunt.registerTask('build', ['clean', 'copy']);
    grunt.registerTask('test', ['karma']);
    grunt.registerTask('package', ['clean:crushStage', 'copy:crushSettings', 'compress', 'clean:crushStage']);
    grunt.registerTask('default', ['build', 'package']);
};
