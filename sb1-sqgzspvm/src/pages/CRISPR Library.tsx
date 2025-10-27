import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpenIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  ArrowDownTrayIcon,
  MagnifyingGlassIcon,
  FolderIcon,
  TagIcon,
  ClockIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';

interface AcademicResource {
  id: string;
  title: string;
  description: string;
  category: 'notes' | 'books' | 'papers' | 'assignments' | 'syllabus';
  subject: string;
  semester: number;
  uploadedBy: {
    name: string;
    avatar: string;
  };
  uploadDate: string;
  downloads: number;
  rating: number;
  fileSize: string;
  fileUrl: string;
}

const CRISPR = () => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemester, setSelectedSemester] = useState<number | 'all'>(
    'all'
  );

  const categories = [
    { id: 'all', name: 'All Resources', icon: FolderIcon },
    { id: 'notes', name: 'Lecture Notes', icon: DocumentTextIcon },
    { id: 'books', name: 'Books', icon: BookOpenIcon },
    { id: 'papers', name: 'Research Papers', icon: AcademicCapIcon },
    { id: 'assignments', name: 'Assignments', icon: DocumentTextIcon },
    { id: 'syllabus', name: 'Syllabus', icon: BookOpenIcon },
  ];

  // ✅ UPDATED fileUrl properties with sample PDFs for demonstration
  const resources: AcademicResource[] = [
    {
      id: '1',
      title: 'Data Structures and Algorithms - Complete Notes',
      description:
        'Comprehensive notes covering all DSA topics with examples and practice problems',
      category: 'notes',
      subject: 'Data Structures',
      semester: 3,
      uploadedBy: {
        name: 'Aarav Singh',
        avatar:
          'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
      },
      uploadDate: '2025-10-15',
      downloads: 245,
      rating: 4.8,
      fileSize: '2.5 MB',
      fileUrl:
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    },
    {
      id: '2',
      title: 'Introduction to Machine Learning',
      description: 'ML fundamentals with Python implementation examples',
      category: 'books',
      subject: 'Machine Learning',
      semester: 5,
      uploadedBy: {
        name: 'Diya Mehta',
        avatar:
          'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      },
      uploadDate: '2025-10-12',
      downloads: 189,
      rating: 4.9,
      fileSize: '15.3 MB',
      fileUrl: 'https://www.orimi.com/pdf-test.pdf',
    },
    {
      id: '3',
      title: 'Computer Networks Lab Assignment Solutions',
      description:
        'Solutions to all lab assignments with detailed explanations',
      category: 'assignments',
      subject: 'Computer Networks',
      semester: 4,
      uploadedBy: {
        name: 'Rohan Kumar',
        avatar:
          'https://images.pexels.com/photos/1516680/pexels-photo-1516680.jpeg',
      },
      uploadDate: '2025-10-10',
      downloads: 312,
      rating: 4.6,
      fileSize: '1.8 MB',
      fileUrl: 'https://www.africau.edu/images/default/sample.pdf',
    },
    {
      id: '4',
      title: 'Database Management Systems Syllabus',
      description: 'Complete syllabus for DBMS course with learning outcomes',
      category: 'syllabus',
      subject: 'DBMS',
      semester: 3,
      uploadedBy: {
        name: 'Ananya Patel',
        avatar:
          'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
      },
      uploadDate: '2025-10-08',
      downloads: 156,
      rating: 4.7,
      fileSize: '0.5 MB',
      fileUrl:
        'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    },
    {
      id: '5',
      title: 'Deep Learning Research Paper Collection',
      description: 'Curated collection of important deep learning papers',
      category: 'papers',
      subject: 'Deep Learning',
      semester: 6,
      uploadedBy: {
        name: 'Vikram Sharma',
        avatar:
          'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
      },
      uploadDate: '2025-10-05',
      downloads: 98,
      rating: 4.9,
      fileSize: '25.7 MB',
      fileUrl: 'https://www.orimi.com/pdf-test.pdf',
    },
  ];

  const filteredResources = resources.filter((resource) => {
    const matchesCategory =
      activeCategory === 'all' || resource.category === activeCategory;
    const matchesSemester =
      selectedSemester === 'all' || resource.semester === selectedSemester;
    const matchesSearch =
      resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSemester && matchesSearch;
  });

  const popularSubjects = [
    { name: 'Data Structures', count: 45 },
    { name: 'Machine Learning', count: 38 },
    { name: 'Web Development', count: 32 },
    { name: 'Computer Networks', count: 28 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                CRISPR Library
              </h1>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                College Resource Information System for Professional Resources
                (further changes will be done later [just a presentation])
              </p>

              {/* ✅ Added new informative section below */}
              <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
                For detailed research visit{' '}
                <a
                  href="http://192.168.77.84:42069/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline dark:text-blue-400"
                >
                  http://192.168.77.84:42069/
                </a>
                . To upload required resources in this custom library, use the{' '}
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  Upload Resource
                </span>{' '}
                button.
              </p>
            </div>

            <button className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg hover:from-blue-700 hover:to-cyan-700 transition shadow-md">
              <PlusIcon className="w-5 h-5 mr-2" />
              Upload Resource
            </button>
          </div>

          {/* Search and Filter Section */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search resources by title, subject, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={selectedSemester}
                onChange={(e) =>
                  setSelectedSemester(
                    e.target.value === 'all' ? 'all' : parseInt(e.target.value)
                  )
                }
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Semesters</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Categories
                </h2>
                <div className="space-y-2">
                  {categories.map((category) => {
                    const Icon = category.icon;
                    return (
                      <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={`w-full flex items-center px-4 py-2 rounded-lg transition ${
                          activeCategory === category.id
                            ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                      >
                        <Icon className="w-5 h-5 mr-3" />
                        <span className="text-sm font-medium">
                          {category.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Popular Subjects
                  </h3>
                  <div className="space-y-2">
                    {popularSubjects.map((subject, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-700/50"
                      >
                        <span className="text-xs text-gray-700 dark:text-gray-300">
                          {subject.name}
                        </span>
                        <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                          {subject.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Resource Cards */}
            <div className="lg:col-span-3">
              <div className="space-y-4">
                {filteredResources.length === 0 ? (
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center">
                    <DocumentTextIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                      No resources found
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      Try adjusting your filters or search query
                    </p>
                  </div>
                ) : (
                  filteredResources.map((resource, index) => (
                    <motion.div
                      key={resource.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition"
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                              Semester {resource.semester}
                            </span>
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                              {resource.category.charAt(0).toUpperCase() +
                                resource.category.slice(1)}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {resource.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {resource.description}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                            <div className="flex items-center">
                              <TagIcon className="w-4 h-4 mr-1" />
                              {resource.subject}
                            </div>
                            <div className="flex items-center">
                              <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                              {resource.downloads} downloads
                            </div>
                            <div className="flex items-center">
                              <StarIcon className="w-4 h-4 mr-1 text-yellow-500" />
                              {resource.rating}
                            </div>
                            <div className="flex items-center">
                              <DocumentTextIcon className="w-4 h-4 mr-1" />
                              {resource.fileSize}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
                        <div className="flex items-center">
                          <img
                            src={resource.uploadedBy.avatar}
                            alt={resource.uploadedBy.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <div className="ml-3">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                              {resource.uploadedBy.name}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                              <ClockIcon className="w-3 h-3 mr-1" />
                              {new Date(resource.uploadDate).toLocaleDateString(
                                'en-US',
                                {
                                  month: 'short',
                                  day: 'numeric',
                                  year: 'numeric',
                                }
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {/* ✅ CHANGED <button> TO <a> FOR PREVIEW */}
                          <a
                            href={resource.fileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition text-sm"
                          >
                            Preview
                          </a>
                          {/* ✅ CHANGED <button> TO <a> FOR DOWNLOAD */}
                          <a
                            href={resource.fileUrl}
                            download
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm flex items-center"
                          >
                            <ArrowDownTrayIcon className="w-4 h-4 mr-1" />
                            Download
                          </a>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CRISPR;
