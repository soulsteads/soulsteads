class SoulsteadsModelRouter < Formula
  desc "Install the Soulsteads router CLI"
  homepage "https://github.com/soulsteads/soulsteads-model-router"
  version "0.4.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router-linux-x86_64.tar.gz"
      sha256 "4ae3759de6bf6fbe5d66047978ea5d9508adbf86e270042d8dc62b013d2aef4c"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router-linux-aarch64.tar.gz"
      sha256 "129e8bc2813c964291686e69a2beb70d079284d90b8a148a7f6096b596545e07"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router-v0.4.0-macos-arm64.tar.gz"
      sha256 "9e9a6b4bb8ec0af9916a16dd50522efd1f71052d02aabd773bfd728431627cc0"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-model-router/releases/download/v0.4.0/soulsteads-model-router-v0.4.0-macos-x86_64.tar.gz"
      sha256 "9d0f00b501187939585d8c5f8f18cce51ccb49548d87bb62404c174b849cb8c2"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.34 or newer." unless actual && Version.new(actual) >= Version.new("2.34")
      bin.install "soulsteads-router"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.34 or newer." unless actual && Version.new(actual) >= Version.new("2.34")
      bin.install "soulsteads-router"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-router"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-router"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "LiteLLM-LICENSE.txt", "dependency-notices"
  end

  test do
    system bin/"soulsteads-router", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"LiteLLM-LICENSE.txt"
    assert_path_exists pkgshare/"dependency-notices"
  end
end
